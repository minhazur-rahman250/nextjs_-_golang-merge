import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Course } from './entities/course.entity.js';
import { Lesson } from './entities/lesson.entity.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';
import { CreateLessonDto } from './dto/create-lesson.dto.js';
import { UpdateLessonDto } from './dto/update-lesson.dto.js';
import { QueryCourseDto } from './dto/query-course.dto.js';
import { SearchService } from '../search/search.service.js';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course) private courseRepository: Repository<Course>,
    @InjectRepository(Lesson) private lessonRepository: Repository<Lesson>,
    private searchService: SearchService,
  ) {}

  async create(dto: CreateCourseDto, teacherId: number): Promise<Course> {
    const course = this.courseRepository.create({ ...dto, teacherId });
    const saved = await this.courseRepository.save(course);
    await this.searchService.syncCourseIndex(saved.id);
    return saved;
  }

  async findAll(query: QueryCourseDto) {
    const { page = 1, limit = 10, search } = query;

    const [data, total] = await this.courseRepository.findAndCount({
      where: {
        isPublished: true,
        ...(search ? { title: Like(`%${search}%`) } : {}),
      },
      relations: { teacher: true },
      select: { teacher: { id: true, name: true } }, // teacher এর email পাবলিক না
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { data, meta: { total, page, lastPage: Math.ceil(total / limit) } };
  }

  async findMyCourses(teacherId: number): Promise<Course[]> {
    return this.courseRepository.find({
      where: { teacherId },
      relations: { lessons: true },
      order: { createdAt: 'DESC' },
    });
  }

  // পাবলিক: শুধু published course, আর lesson এর নাম। video ও content শুধু enroll করা student পায়
  async findOne(id: number) {
    const course = await this.courseRepository.findOne({
      where: { id, isPublished: true },
      relations: { teacher: true, lessons: true },
    });
    if (!course) throw new NotFoundException(`Course with id ${id} পাওয়া যায়নি`);
    return {
      ...course,
      teacher: { id: course.teacher.id, name: course.teacher.name },
      lessons: course.lessons.map(({ id, title, order }) => ({ id, title, order })),
    };
  }

  private async verifyOwnership(courseId: number, teacherId: number): Promise<Course> {
    const course = await this.courseRepository.findOneBy({ id: courseId });
    if (!course) throw new NotFoundException(`Course with id ${courseId} পাওয়া যায়নি`);
    if (course.teacherId !== teacherId) {
      throw new ForbiddenException('তুমি শুধু নিজের কোর্স এডিট করতে পারবে');
    }
    return course;
  }

  async update(id: number, dto: UpdateCourseDto, teacherId: number): Promise<Course> {
    const course = await this.verifyOwnership(id, teacherId);
    Object.assign(course, dto);
    const saved = await this.courseRepository.save(course);
    await this.searchService.syncCourseIndex(saved.id);
    return saved;
  }

  async remove(id: number, teacherId: number): Promise<void> {
    await this.verifyOwnership(id, teacherId);
    await this.courseRepository.delete(id);
    await this.searchService.removeFromIndex(id);
  }

  async addLesson(courseId: number, dto: CreateLessonDto, teacherId: number): Promise<Lesson> {
    await this.verifyOwnership(courseId, teacherId);
    const lesson = this.lessonRepository.create({ ...dto, courseId });
    const saved = await this.lessonRepository.save(lesson);
    await this.searchService.syncCourseIndex(courseId); // lesson যোগ হলে lessonCount আপডেট হওয়া উচিত
    return saved;
  }

  async updateLesson(lessonId: number, dto: UpdateLessonDto, teacherId: number): Promise<Lesson> {
    const lesson = await this.lessonRepository.findOne({
      where: { id: lessonId },
      relations: { course: true },
    });
    if (!lesson) throw new NotFoundException('Lesson পাওয়া যায়নি');
    if (lesson.course.teacherId !== teacherId) {
      throw new ForbiddenException('তুমি শুধু নিজের কোর্সের লেসন এডিট করতে পারবে');
    }
    Object.assign(lesson, dto);
    return this.lessonRepository.save(lesson);
  }

  async removeLesson(lessonId: number, teacherId: number): Promise<void> {
    const lesson = await this.lessonRepository.findOne({
      where: { id: lessonId },
      relations: { course: true },
    });
    if (!lesson) throw new NotFoundException('Lesson পাওয়া যায়নি');
    if (lesson.course.teacherId !== teacherId) {
      throw new ForbiddenException('তুমি শুধু নিজের কোর্সের লেসন ডিলিট করতে পারবে');
    }
    const courseId = lesson.courseId;
    await this.lessonRepository.delete(lessonId);
    await this.searchService.syncCourseIndex(courseId); // lesson কমলে lessonCount আপডেট হওয়া উচিত
  }
}
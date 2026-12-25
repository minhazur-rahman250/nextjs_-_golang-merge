import { NotFoundException } from '@nestjs/common';
import { CourseService } from './course.service.js';

const saved = {
  id: 1,
  title: 'Go for beginners',
  isPublished: true,
  teacherId: 7,
  teacher: { id: 7, name: 'Rina', email: 'rina@example.com', password: 'hash' },
  lessons: [{ id: 3, title: 'Hello', order: 1, videoUrl: 'https://example.com/v', content: 'the paid text' }],
};
const service = (course: unknown) => {
  const courses = { findOne: vi.fn().mockResolvedValue(course), findOneBy: vi.fn().mockResolvedValue(course) };
  return { courses, service: new CourseService(courses as any, {} as any, {} as any) };
};

describe('what a visitor sees of a course', () => {
  it('asks only for published courses', async () => {
    const { courses, service: s } = service(null);
    await expect(s.findOne(1)).rejects.toThrow(NotFoundException);
    expect(courses.findOne.mock.calls[0]![0].where).toEqual({ id: 1, isPublished: true });
  });

  it('leaves out lesson content and the email of the teacher', async () => {
    const seen = JSON.stringify(await service(saved).service.findOne(1));
    expect(seen).toContain('Hello');
    for (const secret of ['the paid text', 'example.com', 'hash']) expect(seen).not.toContain(secret);
  });

  it('lets a teacher change an unpublished course of their own only', async () => {
    const { service: s } = service({ ...saved, isPublished: false });
    await expect(s.remove(1, 8)).rejects.toThrow('নিজের কোর্স');
  });
});

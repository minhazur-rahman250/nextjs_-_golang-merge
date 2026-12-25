import { IsEmail, IsEnum, IsNotEmpty, IsOptional, MinLength } from 'class-validator';
import { Role } from '../../common/enums/role.enum.js';

export class CreateUserDto {
  @IsNotEmpty({ message: 'নাম খালি রাখা যাবে না' })
  name: string;

  @IsEmail({}, { message: 'সঠিক email ফরম্যাট দিতে হবে' })
  email: string;

  @MinLength(6, { message: 'পাসওয়ার্ড কমপক্ষে 6 অক্ষরের হতে হবে' })
  password: string;

  // decorator না থাকলে whitelist এই field আটকে দেয়, admin role দিতে পারে না
  @IsOptional()
  @IsEnum(Role)
  role: Role;
  
}
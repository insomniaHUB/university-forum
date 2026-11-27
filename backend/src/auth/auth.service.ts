import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersRepository } from '../users/users.repository';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginUserDto } from '../users/dto/login-user.dto';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  // Регистрация + сразу токен, чтобы фронт не делал второй запрос
  async register(createUserDto: CreateUserDto): Promise<AuthResponseDto> {
    const user = await this.usersService.register(createUserDto);
    const accessToken = await this.jwtService.signAsync({ sub: user.id });
    return new AuthResponseDto(accessToken, user);
  }

  async login(loginUserDto: LoginUserDto): Promise<AuthResponseDto> {
    const user = await this.usersRepository.findByEmail(loginUserDto.email);
    if (!user || user.password !== loginUserDto.password) {
      throw new UnauthorizedException('Неверный email или пароль');
    }
    // sub (subject) — стандартное поле JWT, кладём туда id пользователя
    const accessToken = await this.jwtService.signAsync({ sub: user.id });
    return new AuthResponseDto(accessToken, new UserResponseDto(user));
  }
}
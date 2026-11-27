import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entity/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  // Создает сущность пользователя из DTO и сохраняет её в таблицу users
  async createAndSave(createUserDto: CreateUserDto): Promise<User> {
    const user = this.repository.create(createUserDto);
    return this.repository.save(user);
  }

  // Ищет пользователя по email (нужно при регистрации и входе)
  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  // Ищет пользователя по ID (нужно для просмотра профиля и привязки к темам/комментариям)
  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async update(user: User, updateUserDto: UpdateUserDto): Promise<User> {
    Object.assign(user, updateUserDto);
    return this.repository.save(user);
  }
}
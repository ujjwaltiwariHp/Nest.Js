import { Injectable, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async create(dto: CreateUserDto) {
    try {
      const query = `
        INSERT INTO users (name, email, password)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, created_at
      `;
      const rows = await this.db.query(query, [dto.name, dto.email, dto.password]);
      return rows[0];
    } catch (err: any) {
      // basic unique email handling
      if (err.code === '23505') { // unique_violation
        throw new ConflictException('Email already exists');
      }
      throw err;
    }
  }

  async findAll() {
    return this.db.query('SELECT id, name, email, created_at FROM users ORDER BY id');
  }
}

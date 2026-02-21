import { Injectable, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';

const SALT_ROUNDS = 10;

export interface AuthResult {
  user: { id: string; username: string };
  token: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(username: string, password: string): Promise<AuthResult> {
    const normalized = username?.trim();
    if (!normalized || !password) {
      throw new ConflictException('Username and password are required');
    }
    const existing = await this.userRepo.findOne({
      where: { username: normalized.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('Username already taken');
    }
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = this.userRepo.create({
      username: normalized.toLowerCase(),
      passwordHash,
    });
    await this.userRepo.save(user);
    const token = this.jwtService.sign({
      sub: user.id,
      username: user.username,
    });
    return {
      user: { id: user.id, username: user.username },
      token,
    };
  }

  async login(username: string, password: string): Promise<AuthResult | null> {
    const normalized = username?.trim();
    if (!normalized || !password) return null;
    const user = await this.userRepo.findOne({
      where: { username: normalized.toLowerCase() },
    });
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return null;
    const token = this.jwtService.sign({
      sub: user.id,
      username: user.username,
    });
    return {
      user: { id: user.id, username: user.username },
      token,
    };
  }

  logout(): void {
    // JWT is stateless; client discards token. Optional: token blacklist here.
  }

  async validateToken(payload: { sub: string }): Promise<User | null> {
    return this.userRepo.findOne({ where: { id: payload.sub } });
  }
}

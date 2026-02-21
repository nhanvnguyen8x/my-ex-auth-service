import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with username and password' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Returns user and JWT token' })
  @ApiResponse({ status: 401, description: 'Invalid username or password' })
  async login(@Body() body: LoginDto) {
    const result = await this.auth.login(body?.username ?? '', body?.password ?? '');
    if (!result) {
      return { statusCode: 401, message: 'Invalid username or password' };
    }
    return result;
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: 'User created, returns user and JWT token' })
  @ApiResponse({ status: 409, description: 'Username already taken' })
  async register(@Body() body: RegisterDto) {
    return this.auth.register(body?.username ?? '', body?.password ?? '');
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout (invalidate session)' })
  @ApiResponse({ status: 200, description: 'Logged out' })
  logout() {
    this.auth.logout();
    return {};
  }
}

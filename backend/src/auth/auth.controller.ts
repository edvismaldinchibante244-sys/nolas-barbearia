import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post('forgot-password')
  forgot(@Body() b: { identifier?: string }) {
    return this.auth.requestReset(String(b?.identifier || ''));
  }

  @Post('reset-password')
  reset(@Body() b: { identifier?: string; code?: string; password?: string }) {
    return this.auth.resetPassword(String(b?.identifier || ''), String(b?.code || ''), String(b?.password || ''));
  }
}

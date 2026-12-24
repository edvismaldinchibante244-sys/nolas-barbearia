import { Body, Controller, Ip, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto, @Ip() ip: string) {
    return this.auth.register(dto, ip);
  }

  @Post('login')
  login(@Body() dto: LoginDto, @Ip() ip: string) {
    return this.auth.login(dto, ip);
  }

  @Post('forgot-password')
  forgot(@Body() b: { identifier?: string }, @Ip() ip: string) {
    return this.auth.requestReset(String(b?.identifier || ''), ip);
  }

  @Post('reset-password')
  reset(@Body() b: { identifier?: string; code?: string; password?: string }, @Ip() ip: string) {
    return this.auth.resetPassword(String(b?.identifier || ''), String(b?.code || ''), String(b?.password || ''), ip);
  }
}

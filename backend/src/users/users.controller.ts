import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}
  @Get() findAll() { return this.users.findAll(); }
  @Get('me') me(@Req() req: any) { return this.users.me(req.user.userId); }
  @Patch('me') update(@Req() req: any, @Body() b: any) { return this.users.update(req.user.userId, b); }
}

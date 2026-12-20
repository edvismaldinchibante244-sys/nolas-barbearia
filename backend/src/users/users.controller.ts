import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { assertOwner } from '../auth/roles';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}
  @Get() findAll() { return this.users.findAll(); }
  @Get('me') me(@Req() req: any) { return this.users.me(req.user.userId); }
  @Patch('me') update(@Req() req: any, @Body() b: any) { return this.users.update(req.user.userId, b); }

  @Get('rewards') rewards() { return this.users.rewards(); }
  @Post('me/redeem') redeem(@Req() req: any, @Body() b: any) { return this.users.redeem(req.user.userId, String(b?.rewardId || '')); }

  @Post() createClient(@Req() req: any, @Body() b: any) { assertOwner(req); return this.users.createClient(b); }
  @Patch(':id') updateClient(@Req() req: any, @Param('id') id: string, @Body() b: any) { assertOwner(req); return this.users.updateClient(id, b); }
}

import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OwnerOnly } from '../auth/roles';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}
  @OwnerOnly() @Get() findAll() { return this.users.findAll(); }
  @Get('me') me(@Req() req: any) { return this.users.me(req.user.userId); }
  @Patch('me') update(@Req() req: any, @Body() b: any) { return this.users.update(req.user.userId, b, `${req.protocol}://${req.get('host')}/api`); }

  @Patch('me/password') password(@Req() req: any, @Body() b: any) { return this.users.changePassword(req.user.userId, b?.current, b?.next); }

  @Post('me/delete') remove(@Req() req: any, @Body() b: any) { return this.users.deleteAccount(req.user.userId, b?.password); }

  @Get('rewards') rewards() { return this.users.rewards(); }
  @Post('me/redeem') redeem(@Req() req: any, @Body() b: any) { return this.users.redeem(req.user.userId, String(b?.rewardId || '')); }

  @OwnerOnly() @Post() createClient(@Body() b: any) { return this.users.createClient(b); }
  @OwnerOnly() @Patch(':id') updateClient(@Param('id') id: string, @Body() b: any) { return this.users.updateClient(id, b); }
  @OwnerOnly() @Delete(':id') removeClient(@Req() req: any, @Param('id') id: string) { return this.users.removeClient(req.user.userId, id); }
}

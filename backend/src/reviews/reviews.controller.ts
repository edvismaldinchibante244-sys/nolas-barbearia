import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OwnerOnly } from '../auth/roles';

@Controller('reviews')
export class ReviewsController {
  constructor(private svc: ReviewsService) {}
  @Get() findPublic() { return this.svc.findPublic(); } // site
  @OwnerOnly() @Get('all') findAll() { return this.svc.findAll(); }
  @UseGuards(JwtAuthGuard) @Get('me') findMine(@Req() req: any) { return this.svc.findMine(req.user.userId); }
  @UseGuards(JwtAuthGuard) @Post() create(@Req() req: any, @Body() b: any) { return this.svc.create(req.user.userId, b); }
  @OwnerOnly() @Patch(':id') hide(@Param('id') id: string, @Body() b: any) { return this.svc.hide(id, b?.hidden === true); }
  @UseGuards(JwtAuthGuard) @Delete(':id') remove(@Req() req: any, @Param('id') id: string) { return this.svc.remove(req.user.userId, id); }
}

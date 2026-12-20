import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
@Controller('reviews')
export class ReviewsController {
  constructor(private svc: ReviewsService) {}
  @Get() findAll() { return this.svc.findAll(); }
  @UseGuards(JwtAuthGuard) @Post() create(@Req() req: any, @Body() b: any) { return this.svc.create(req.user.userId, b); }
}

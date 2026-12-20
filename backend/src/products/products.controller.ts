import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('products')
export class ProductsController {
  constructor(private svc: ProductsService) {}
  @UseGuards(JwtAuthGuard) @Get() findAll() { return this.svc.findAll(); }
  @UseGuards(JwtAuthGuard) @Post() create(@Body() b: any) { return this.svc.create(b); }
  @UseGuards(JwtAuthGuard) @Patch(':id') update(@Param('id') id: string, @Body() b: any) { return this.svc.update(id, b); }
  @UseGuards(JwtAuthGuard) @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

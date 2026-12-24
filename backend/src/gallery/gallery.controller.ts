import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { GalleryService } from './gallery.service';
import { OwnerOnly } from '../auth/roles';

@Controller('gallery')
export class GalleryController {
  constructor(private svc: GalleryService) {}
  @Get() findAll() { return this.svc.findAll(); }
  @OwnerOnly() @Post() create(@Body() b: any) { return this.svc.create(b); }
  @OwnerOnly() @Patch(':id') update(@Param('id') id: string, @Body() b: any) { return this.svc.update(id, b); }
  @OwnerOnly() @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

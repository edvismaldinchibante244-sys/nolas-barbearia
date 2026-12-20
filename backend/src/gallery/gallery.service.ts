import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GalleryService {
  constructor(private prisma: PrismaService) {}
  findAll() { return this.prisma.galleryPhoto.findMany({ orderBy: { createdAt: 'desc' } }); }
  create(data: any) { return this.prisma.galleryPhoto.create({ data }); }
  update(id: string, data: any) { return this.prisma.galleryPhoto.update({ where: { id }, data }); }
  remove(id: string) { return this.prisma.galleryPhoto.delete({ where: { id } }); }
}

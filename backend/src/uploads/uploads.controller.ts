import { Controller, Get, Param, Post, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { UploadsService } from './uploads.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('uploads')
export class UploadsController {
  constructor(private uploads: UploadsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  upload(@UploadedFile() file: any, @Req() req: Request) {
    // mesmo host por onde o cliente chegou (localhost, IP da rede, domínio...)
    const baseUrl = `${req.protocol}://${req.get('host')}/api`;
    return this.uploads.put(file, baseUrl);
  }

  @Get('file/:key')
  async serve(@Param('key') key: string, @Res() res: Response) {
    const o = await this.uploads.get(decodeURIComponent(key));
    res.setHeader('Content-Type', o.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    o.body.pipe(res);
  }
}

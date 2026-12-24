import { Controller, Get, Param, Post, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { TAMANHO_MAX, UploadsService } from './uploads.service';
import { Limite } from '../seguranca/limites';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

const chaveDoEndereco = (k: string) => { try { return decodeURIComponent(k); } catch { return ''; } };

@Controller('uploads')
export class UploadsController {
  constructor(private uploads: UploadsService) {}
  private limite = new Limite(20, 60, 'Enviou muitas fotos.');

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: TAMANHO_MAX * 2 } }))
  upload(@UploadedFile() file: any, @Req() req: Request) {
    const u = (req as any).user; if (u.role !== 'OWNER') this.limite.usar(u.userId);
    // mesmo host por onde o cliente chegou (localhost, IP da rede, domínio...)
    const baseUrl = `${req.protocol}://${req.get('host')}/api`;
    return this.uploads.put(file, baseUrl);
  }

  @Get('file/:key')
  async serve(@Param('key') key: string, @Res() res: Response) {
    const o = await this.uploads.get(chaveDoEndereco(key));
    res.setHeader('Content-Type', o.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    o.body.pipe(res);
  }
}

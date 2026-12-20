import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';

@Injectable()
export class UploadsService {
  private s3: S3Client | null = null;

  private client() {
    if (this.s3) return this.s3;
    const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
    if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY)
      throw new InternalServerErrorException('R2 não configurado (ver backend/.env)');
    this.s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    });
    return this.s3;
  }

  /**
   * baseUrl vem do pedido (ex.: http://192.168.188.136:3333/api) para que a foto
   * seja acessível pelo mesmo endereço por onde o cliente falou connosco.
   * Em produção, defina PUBLIC_API_URL para forçar o domínio final.
   */
  async put(file: { originalname: string; mimetype: string; buffer: Buffer }, baseUrl: string) {
    if (!file) throw new InternalServerErrorException('Nenhum ficheiro recebido');
    const safe = (file.originalname || 'foto').replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `royalcut/${Date.now()}-${safe}`;
    await this.client().send(new PutObjectCommand({
      Bucket: process.env.R2_BUCKET, Key: key, Body: file.buffer, ContentType: file.mimetype || 'image/jpeg',
    }));
    const base = (process.env.PUBLIC_API_URL || baseUrl).replace(/\/$/, '');
    return { url: `${base}/uploads/file/${encodeURIComponent(key)}`, key };
  }

  async get(key: string) {
    try {
      const obj = await this.client().send(new GetObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
      return { body: obj.Body as Readable, contentType: obj.ContentType || 'image/jpeg' };
    } catch {
      throw new NotFoundException('Imagem não encontrada');
    }
  }
}

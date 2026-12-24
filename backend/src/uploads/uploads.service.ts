import { BadRequestException, Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';
import { createReadStream, existsSync } from 'fs';
import { mkdir, unlink, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { randomBytes } from 'crypto';
import { limparJpeg, tipoReal } from '../seguranca/imagem';

export const TAMANHO_MAX = 10 * 1024 * 1024;
/** Pasta de reserva no computador, usada só em desenvolvimento quando o R2 não responde. */
const PASTA = join(process.cwd(), 'fotos');
const LOCAL = /^local\/([A-Za-z0-9_-][A-Za-z0-9._-]*)$/;
const NUVEM = /^royalcut\/[A-Za-z0-9._-]+$/;
const POR_EXTENSAO: Record<string, string> = { '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif' };
/** O que cada recusa do R2 quer dizer, para quem gere a barbearia. */
const MOTIVO: Record<string, string> = {
  InvalidAccessKeyId: 'a R2_ACCESS_KEY_ID já não existe (o token foi apagado ou trocado)',
  SignatureDoesNotMatch: 'a R2_SECRET_ACCESS_KEY não corresponde à R2_ACCESS_KEY_ID',
  Unauthorized: 'as chaves do R2 já não são válidas (o token foi apagado ou trocado)',
  AccessDenied: 'o token não tem permissão de leitura e escrita («Object Read & Write») neste bucket',
  NoSuchBucket: 'não existe nenhum bucket com o nome que está em R2_BUCKET',
};

@Injectable()
export class UploadsService {
  private s3: S3Client | null = null;
  private log = new Logger('Fotos');

  private client() {
    if (this.s3) return this.s3;
    const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
    if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) throw Object.assign(new Error('faltam as chaves R2_ em backend/.env'), { name: 'SemChaves' });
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
    if (!file) throw new BadRequestException('Nenhuma foto recebida');
    const tipo = tipoReal(file.buffer);
    if (!tipo) throw new BadRequestException('Use uma foto JPG, PNG ou WEBP');
    if (file.buffer.length > TAMANHO_MAX) throw new BadRequestException('A foto tem mais de 10 MB');
    // nome ao acaso: não revela o nome que o ficheiro tinha nem deixa adivinhar outras fotos
    const nome = `${Date.now()}-${randomBytes(12).toString('hex')}${tipo.ext}`;
    const corpo = tipo.mime === 'image/jpeg' ? limparJpeg(file.buffer) : file.buffer; // sem o local GPS onde foi tirada
    let key = `royalcut/${nome}`;
    try {
      await this.client().send(new PutObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key, Body: corpo, ContentType: tipo.mime }));
    } catch (e: any) {
      // o motivo fica na consola; quem envia a foto não precisa de detalhes da configuração
      this.log.error(`Foto não guardada: ${MOTIVO[e?.name] || MOTIVO[e?.Code] || `${e?.name}: ${e?.message}`}`);
      // num servidor o disco pode ser apagado a cada publicação: aí a falha tem de se ver
      if (process.env.NODE_ENV === 'production') throw new ServiceUnavailableException('Não foi possível guardar a foto agora. Tente mais tarde.');
      await mkdir(PASTA, { recursive: true });
      await writeFile(join(PASTA, nome), corpo);
      key = `local/${nome}`;
      this.log.warn(`A foto ficou guardada neste computador, em backend/fotos/${nome}. Resolva o R2 antes de publicar o site.`);
    }
    const base = (process.env.PUBLIC_API_URL || baseUrl).replace(/\/$/, '');
    return { url: `${base}/uploads/file/${encodeURIComponent(key)}`, key };
  }

  /** Chave de uma foto guardada por nós; null se o endereço for de outro sítio. */
  chave(url: string | null | undefined) {
    const m = url?.match(/\/uploads\/file\/([^/?#]+)$/);
    if (!m) return null;
    try { const k = decodeURIComponent(m[1]); return LOCAL.test(k) || NUVEM.test(k) ? k : null; } catch { return null; }
  }

  /** Apaga o ficheiro. Se falhar, fica escrito na consola qual é, para o apagar à mão. */
  async apagar(key: string) {
    try {
      const local = key.match(LOCAL);
      if (local) await unlink(join(PASTA, local[1]));
      else await this.client().send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
    } catch (e: any) { if (e?.code !== 'ENOENT') this.log.error(`Foto por apagar, apague-a à mão: ${key} (${MOTIVO[e?.name] || e?.name})`); }
  }

  async get(key: string) {
    const local = key.match(LOCAL);
    if (local) {
      const caminho = join(PASTA, local[1]);
      if (!existsSync(caminho)) throw new NotFoundException('Imagem não encontrada');
      return { body: createReadStream(caminho) as Readable, contentType: POR_EXTENSAO[extname(caminho).toLowerCase()] || 'image/jpeg' };
    }
    if (!NUVEM.test(key)) throw new NotFoundException('Imagem não encontrada'); // só as nossas fotos, nada mais que esteja no mesmo sítio
    try {
      const obj = await this.client().send(new GetObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
      return { body: obj.Body as Readable, contentType: /^image\/(jpeg|png|webp|gif|avif)$/.test(obj.ContentType || '') ? obj.ContentType! : 'image/jpeg' };
    } catch {
      throw new NotFoundException('Imagem não encontrada');
    }
  }
}

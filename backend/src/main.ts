import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { cabecalhos } from './seguranca/cabecalhos';
import { EnderecosDasFotos } from './uploads/enderecos.interceptor';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.disable('x-powered-by');
  // atrás de um servidor intermédio (Railway, Nginx), diz em quantos confiar para ler o endereço verdadeiro de quem pede
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);
  app.use(cabecalhos);
  // CORS_ORIGINS: endereços do site separados por vírgula. Em desenvolvimento aceita todos, para o telemóvel na mesma rede.
  const origens = (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
  const producao = process.env.NODE_ENV === 'production';
  if (producao && !origens.length) console.warn('CORS_ORIGINS por preencher em backend/.env: o site não vai conseguir falar com a API.');
  const permiteVercel = (o: string) => { try { return /\.vercel\.app$/.test(new URL(o).hostname); } catch { return false; } };
  app.enableCors({ origin: (o: string | undefined, cb: (e: Error | null, ok?: boolean) => void) => cb(null, !o || origens.includes(o.replace(/\/$/, '')) || permiteVercel(o)) });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(new EnderecosDasFotos());
  const port = process.env.PORT || 3333;
  await app.listen(port);
  console.log(`BSN Nolas API a correr em http://localhost:${port}/api`);
}
bootstrap();

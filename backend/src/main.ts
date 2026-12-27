import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { cabecalhos } from './seguranca/cabecalhos';
import { limiteGeral } from './seguranca/rede';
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
  // só os endereços deste projeto no Vercel, não os de outras pessoas
  const permiteVercel = (o: string) => /^https:\/\/bsn-nolas(-[a-z0-9-]+-chiba-service|-chiba-service)?\.vercel\.app$/.test(o);
  app.enableCors({ origin: (o: string | undefined, cb: (e: Error | null, ok?: boolean) => void) => cb(null, !o || origens.includes(o.replace(/\/$/, '')) || permiteVercel(o)) });
  app.use(limiteGeral); // depois do CORS, para o site conseguir ler o aviso
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(new EnderecosDasFotos());
  const port = process.env.PORT || 3333;
  await app.listen(port);
  console.log(`BSN Nolas API a correr em http://localhost:${port}/api`);
}
bootstrap();

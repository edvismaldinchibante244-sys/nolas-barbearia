import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { chaveDaSessao } from '../seguranca/sessao';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { MailService } from '../mail/mail.service';

@Module({
  imports: [
    // lido só quando o servidor arranca, já com o .env carregado
    JwtModule.registerAsync({
      global: true,
      useFactory: () => ({ secret: chaveDaSessao(), signOptions: { algorithm: 'HS256', expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any }, verifyOptions: { algorithms: ['HS256'] } }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, MailService],
})
export class AuthModule {}

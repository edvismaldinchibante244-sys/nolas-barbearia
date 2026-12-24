import { Module } from '@nestjs/common';
import { SettingsModule } from '../settings/settings.module';
import { MailModule } from '../mail/mail.module';
import { AvisosService } from './avisos.service';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { AvailabilityController } from './availability.controller';
@Module({ imports: [SettingsModule, MailModule], providers: [BookingsService, AvisosService], controllers: [BookingsController, AvailabilityController] })
export class BookingsModule {}

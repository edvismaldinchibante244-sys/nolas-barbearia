import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ServicesModule } from './services/services.module';
import { BookingsModule } from './bookings/bookings.module';
import { BarbersModule } from './barbers/barbers.module';
import { ProductsModule } from './products/products.module';
import { PromotionsModule } from './promotions/promotions.module';
import { ExpensesModule } from './expenses/expenses.module';
import { GalleryModule } from './gallery/gallery.module';
import { PaymentsModule } from './payments/payments.module';
import { ReviewsModule } from './reviews/reviews.module';
import { CommissionsModule } from './commissions/commissions.module';
import { StatsModule } from './stats/stats.module';
import { UploadsModule } from './uploads/uploads.module';
import { SettingsModule } from './settings/settings.module';
import { MensalidadeModule } from './mensalidade/mensalidade.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule, AuthModule, UsersModule, ServicesModule, BookingsModule, BarbersModule,
    ProductsModule, PromotionsModule, ExpensesModule, GalleryModule,
    PaymentsModule, ReviewsModule, CommissionsModule, StatsModule, UploadsModule, SettingsModule, MensalidadeModule,
  ],
})
export class AppModule {}

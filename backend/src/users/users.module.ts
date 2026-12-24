import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UploadsModule } from '../uploads/uploads.module';
import { RewardsController } from './rewards.controller';
import { UsersController } from './users.controller';
@Module({ imports: [UploadsModule], providers: [UsersService], controllers: [UsersController, RewardsController] })
export class UsersModule {}

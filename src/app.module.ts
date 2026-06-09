import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MastersModule } from './masters/masters.module';
import { CategoriesModule } from './categories/categories.module';
import { ReelsModule } from './reels/reels.module';
import { ReviewsModule } from './reviews/reviews.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReportsModule } from './reports/reports.module';
import { UploadsModule } from './uploads/uploads.module';
import { AdminModule } from './admin/admin.module';
import { ChatModule } from './chat/chat.module';
import { TelegramModule } from './telegram/telegram.module';
import { CommunityModule } from './community/community.module';
import { NotificationsModule } from './notifications/notifications.module';
import { EscrowModule } from './escrow/escrow.module';
import envConfig from './config/env.config';

@Module({
  imports: [
    // Configuration Module Setup
    ConfigModule.forRoot({
      isGlobal: true,
      load: [envConfig],
    }),
    // MongoDB Atlas Mongoose Integration
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    MastersModule,
    CategoriesModule,
    ReelsModule,
    ReviewsModule,
    BookingsModule,
    ReportsModule,
    UploadsModule,
    AdminModule,
    ChatModule,
    TelegramModule,
    CommunityModule,
    NotificationsModule,
    EscrowModule,
  ],
})
export class AppModule { }

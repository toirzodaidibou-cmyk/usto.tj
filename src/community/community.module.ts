import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommunityController } from './community.controller';
import { CommunityService } from './community.service';
import { CommunityPost, CommunityPostSchema } from './schemas/post.schema';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: CommunityPost.name, schema: CommunityPostSchema }]),
    UsersModule,
    AuthModule
  ],
  controllers: [CommunityController],
  providers: [CommunityService],
})
export class CommunityModule {}

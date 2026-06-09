import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MastersController } from './masters.controller';
import { MastersService } from './masters.service';
import { Master, MasterSchema } from './schemas/master.schema';
import { MasterPhoto, MasterPhotoSchema } from './schemas/master-photo.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Master.name, schema: MasterSchema },
      { name: MasterPhoto.name, schema: MasterPhotoSchema },
      { name: User.name, schema: UserSchema },
    ]),
    forwardRef(() => AuthModule),
  ],
  controllers: [MastersController],
  providers: [MastersService],
  exports: [MastersService],
})
export class MastersModule {}

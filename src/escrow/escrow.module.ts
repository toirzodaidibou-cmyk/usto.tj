import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EscrowController } from './escrow.controller';
import { EscrowService } from './escrow.service';
import { EscrowTransaction, EscrowTransactionSchema } from './schemas/escrow.schema';
import { Message, MessageSchema } from '../chat/schemas/message.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EscrowTransaction.name, schema: EscrowTransactionSchema },
      { name: Message.name, schema: MessageSchema },
      { name: User.name, schema: UserSchema }
    ]),
    AuthModule
  ],
  controllers: [EscrowController],
  providers: [EscrowService],
  exports: [EscrowService],
})
export class EscrowModule {}

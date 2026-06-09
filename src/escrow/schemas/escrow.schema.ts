import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type EscrowDocument = EscrowTransaction & Document;

@Schema({ timestamps: true })
export class EscrowTransaction {
  @ApiProperty()
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  clientId: string;

  @ApiProperty()
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  masterId: string;

  @ApiProperty()
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Message', required: true })
  invoiceId: string;

  @ApiProperty()
  @Prop({ required: true })
  totalAmount: number;

  @ApiProperty()
  @Prop({ required: true })
  platformFee: number;

  @ApiProperty()
  @Prop({ required: true })
  masterEarnings: number;

  @ApiProperty({ enum: ['held', 'released', 'disputed', 'refunded'] })
  @Prop({ default: 'held' })
  status: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const EscrowTransactionSchema = SchemaFactory.createForClass(EscrowTransaction);

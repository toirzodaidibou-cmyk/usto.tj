import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @ApiProperty()
  @Prop({ required: true, index: true })
  senderId: string;

  @ApiProperty()
  @Prop({ required: true, index: true })
  receiverId: string;

  @ApiProperty()
  @Prop({ required: true })
  messageText: string;

  @ApiProperty()
  @Prop({ default: false })
  read: boolean;

  @ApiProperty({ required: false })
  @Prop({ type: [{ emoji: String, userId: String }], default: [] })
  reactions: { emoji: string; userId: string }[];

  @ApiProperty({ description: 'Type of message: text or invoice', required: false })
  @Prop({ default: 'text' })
  type?: string;

  @ApiProperty({ description: 'Invoice amount in TJS', required: false })
  @Prop()
  invoiceAmount?: number;

  @ApiProperty({ description: 'Invoice status: unpaid, paid', required: false })
  @Prop()
  invoiceStatus?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);

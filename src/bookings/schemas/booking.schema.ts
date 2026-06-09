import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type BookingDocument = Booking & Document;

@Schema({ timestamps: true })
export class Booking {
  @ApiProperty()
  @Prop({ required: true, index: true })
  client: string; // userId of client

  @ApiProperty()
  @Prop({ required: true, index: true })
  master: string; // userId of master

  @ApiProperty()
  @Prop({ required: true })
  date: string; // e.g., "2026-06-05"

  @ApiProperty()
  @Prop({ required: true })
  time: string; // e.g., "14:30"

  @ApiProperty()
  @Prop({ required: true, default: 'pending' })
  status: string; // 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled'

  @ApiProperty()
  @Prop({ default: '' })
  notes: string;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);

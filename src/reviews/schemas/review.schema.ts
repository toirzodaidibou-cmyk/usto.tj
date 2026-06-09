import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type ReviewDocument = Review & Document;

@Schema({ timestamps: true })
export class Review {
  @ApiProperty()
  @Prop({ required: true, index: true })
  client: string; // userId of reviewer user

  @ApiProperty()
  @Prop({ required: true, index: true })
  master: string; // userId of master user

  @ApiProperty()
  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @ApiProperty()
  @Prop({ required: true })
  comment: string;

  @ApiProperty()
  @Prop({ default: () => new Date().toLocaleDateString('ru-RU') })
  date: string; // Formatting localized date e.g. "04.06.2026"
}

export const ReviewSchema = SchemaFactory.createForClass(Review);

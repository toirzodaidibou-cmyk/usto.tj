import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type MasterDocument = Master & Document;

@Schema({ timestamps: true })
export class Master {
  @ApiProperty()
  @Prop({ required: true, unique: true, index: true })
  userId: string;

  @ApiProperty()
  @Prop({ required: true })
  profession: string;

  @ApiProperty()
  @Prop({ required: true })
  experience: string;

  @ApiProperty()
  @Prop({ default: 'Салом! Ман устои ботаҷриба дар соҳаи худам ҳастам.' })
  bio: string;

  @ApiProperty()
  @Prop({ default: 'Кор дар устохона' })
  workType: string;

  @ApiProperty()
  @Prop({ default: 'Дӯш - Шан, 09:00 - 18:00' })
  workingHours: string;

  @ApiProperty()
  @Prop({ default: '' })
  Instagram: string;

  @ApiProperty()
  @Prop({ default: '' })
  Telegram: string;

  @ApiProperty()
  @Prop({ default: '' })
  WhatsApp: string;

  @ApiProperty()
  @Prop({ default: '' })
  address: string;

  @ApiProperty()
  @Prop({ default: 98 })
  trustScore: number;

  @ApiProperty()
  @Prop({ default: 24 })
  completedJobs: number;

  @ApiProperty()
  @Prop({ default: '5.0' })
  rating: string;

  @ApiProperty()
  @Prop({ default: 6 })
  reviewsCount: number;

  @ApiProperty()
  @Prop({ default: 124 })
  followers: number;

  @ApiProperty()
  @Prop({ default: '100%' })
  complaintsResolved: string;

  @ApiProperty()
  @Prop({ default: '5 дақиқа' })
  responseTime: string;

  @ApiProperty()
  @Prop({ default: true })
  isVerified: boolean;

  @ApiProperty()
  @Prop({ default: 'verified' })
  verificationStatus: string;
}

export const MasterSchema = SchemaFactory.createForClass(Master);

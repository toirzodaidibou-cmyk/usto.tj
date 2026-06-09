import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @ApiProperty()
  @Prop({ required: true })
  firstName: string;

  @ApiProperty()
  @Prop({ required: true })
  lastName: string;

  @ApiProperty()
  @Prop({ required: true })
  fullName: string;

  @ApiProperty()
  @Prop({ required: true, unique: true, index: true })
  phone: string;

  @ApiProperty()
  @Prop({ required: true, default: 'master' })
  role: string;

  @ApiProperty({ description: 'Master availability status', default: true })
  @Prop({ default: true })
  isAvailable?: boolean;

  @ApiProperty()
  @Prop({ required: true, default: 'Душанбе' })
  city: string;

  @ApiProperty()
  @Prop({ default: 'Усто' })
  profession?: string;

  @ApiProperty()
  @Prop({ default: '' })
  avatar?: string;

  @ApiProperty({ description: 'URL of uploaded passport/ID photo' })
  @Prop({ default: '' })
  passportPhoto?: string;

  @ApiProperty({ description: 'URL of uploaded selfie with passport' })
  @Prop({ default: '' })
  selfiePhoto?: string;

  @ApiProperty({ description: 'Document verification status', enum: ['pending', 'verified', 'rejected'] })
  @Prop({ default: 'pending' })
  verificationStatus?: string;

  @ApiProperty({ description: 'User wallet balance in TJS', default: 0 })
  @Prop({ default: 0 })
  walletBalance?: number;

  @ApiProperty({ description: 'Array of badge strings like verified, featured, top, premium', default: [] })
  @Prop({ type: [String], default: [] })
  badges?: string[];

  @ApiProperty({ default: 0 })
  @Prop({ default: 0 })
  completedJobs?: number;

  @ApiProperty({ default: 0 })
  @Prop({ default: 0 })
  rating?: number;

  @ApiProperty({ default: 0 })
  @ApiProperty({ default: 0 })
  @Prop({ default: 0 })
  trustScore?: number;

  @ApiProperty()
  @Prop()
  address?: string;

  @ApiProperty()
  @Prop()
  whatsapp?: string;

  @ApiProperty()
  @Prop()
  instagram?: string;

  @ApiProperty()
  @Prop()
  workingHours?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type ReelDocument = Reel & Document;

@Schema({ timestamps: true })
export class Reel {
  @ApiProperty()
  @Prop({ required: true })
  videoUrl: string;

  @ApiProperty()
  @Prop({ required: true })
  title: string;

  @ApiProperty()
  @Prop({ default: '' })
  description: string;

  @ApiProperty()
  @Prop({ default: 0 })
  likes: number;

  @ApiProperty()
  @Prop({ default: 0 })
  comments: number;

  @ApiProperty()
  @Prop({ default: 0 })
  shares: number;

  // Embedded master info for fast reads
  @ApiProperty()
  @Prop({ type: Object, required: true })
  master: {
    id: string;
    name: string;
    profession: string;
    city: string;
    isVerified: boolean;
    trustScore: number;
    avatar: string;
  };

  @ApiProperty()
  @Prop({ type: Array, default: [] })
  commentsList: Array<{
    id: string;
    name: string;
    avatar: string;
    text: string;
    createdAt: string;
  }>;
}

export const ReelSchema = SchemaFactory.createForClass(Reel);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class CommunityPost extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: string;

  @Prop({ required: true })
  content: string;

  @Prop({ default: [] })
  likes: string[];

  @Prop({ default: [] })
  comments: any[];
}

export const CommunityPostSchema = SchemaFactory.createForClass(CommunityPost);

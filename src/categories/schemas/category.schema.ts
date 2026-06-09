import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Category extends Document {
  @Prop({ required: true, unique: true })
  categoryId: string;

  @Prop({ required: true })
  nameTg: string;

  @Prop({ required: true })
  nameRu: string;

  @Prop({ required: true })
  nameEn: string;

  @Prop({ required: true })
  descTg: string;

  @Prop({ required: true })
  descRu: string;

  @Prop({ required: true })
  descEn: string;

  @Prop({ required: true })
  icon: string;

  @Prop({ default: 0 })
  order: number;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

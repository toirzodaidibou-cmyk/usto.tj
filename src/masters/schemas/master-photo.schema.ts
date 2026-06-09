import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type MasterPhotoDocument = MasterPhoto & Document;

@Schema({ timestamps: true })
export class MasterPhoto {
  @ApiProperty()
  @Prop({ required: true })
  masterId: string;

  @ApiProperty()
  @Prop({ required: true })
  url: string;
}

export const MasterPhotoSchema = SchemaFactory.createForClass(MasterPhoto);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type NotificationDocument = Notification & Document;

@Schema({ timestamps: true })
export class Notification {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  content: string;

  @Prop({ required: true, enum: ['General News', 'Important Alert', 'Competition', 'Top Master Results', 'Promotion', 'Policy Update'], default: 'General News' })
  type: string;

  @Prop({ required: true, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' })
  priority: string;

  @Prop({ required: true, enum: ['All Masters', 'All Clients', 'Verified Masters Only', 'Premium Masters Only', 'All'], default: 'All' })
  recipients: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy: string;

  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'User' }], default: [] })
  viewedBy: string[]; // Track who has viewed the notification
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

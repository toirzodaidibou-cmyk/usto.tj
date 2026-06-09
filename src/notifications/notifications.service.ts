import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationSchema, NotificationDocument } from './schemas/notification.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Message, MessageDocument } from '../chat/schemas/message.schema';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>
  ) {}

  async create(data: any, adminId: string) {
    const notification = new this.notificationModel({
      ...data,
      createdBy: adminId
    });
    await notification.save();

    // Broadcast into chat
    const { recipients, title, content, type, priority } = data;
    
    // Construct chat message
    const chatMsgText = `📢 **${type}** [${priority}]\n\n**${title}**\n\n${content}`;

    let userQuery: any = {};
    if (recipients === 'All Masters') userQuery.role = 'master';
    else if (recipients === 'All Clients') userQuery.role = 'client';
    else if (recipients === 'Verified Masters Only') {
      userQuery.role = 'master';
      userQuery.verificationStatus = 'verified';
    } else if (recipients === 'Premium Masters Only') {
      userQuery.role = 'master';
      userQuery.badges = 'premium';
    }

    const targetUsers = await this.userModel.find(userQuery).select('_id').exec();
    
    if (targetUsers.length > 0) {
      const chatMessages = targetUsers.map(u => ({
        senderId: adminId, // Send from the Admin who created the broadcast
        receiverId: u._id.toString(),
        messageText: chatMsgText,
        read: false
      }));
      // Insert in bulk
      await this.messageModel.insertMany(chatMessages);
    }

    return notification;
  }

  async findAllForAdmin() {
    return this.notificationModel.find().sort({ createdAt: -1 }).populate('createdBy', 'fullName').exec();
  }

  async findAllForUser(userId: string, role: string) {
    // Fetch user to get current verification status and badges
    const user = await this.userModel.findById(userId).exec();
    const isVerified = user?.verificationStatus === 'verified';
    const badges = user?.badges || [];

    // Determine which notifications this user should see based on role
    const queries = [{ recipients: 'All' }];
    
    if (role === 'client') {
      queries.push({ recipients: 'All Clients' });
    }
    
    if (role === 'master') {
      queries.push({ recipients: 'All Masters' });
      if (isVerified) {
        queries.push({ recipients: 'Verified Masters Only' });
      }
      if (badges.includes('premium')) {
        queries.push({ recipients: 'Premium Masters Only' });
      }
    }

    return this.notificationModel.find({ $or: queries }).sort({ createdAt: -1 }).exec();
  }

  async markAsViewed(notificationId: string, userId: string) {
    return this.notificationModel.findByIdAndUpdate(
      notificationId,
      { $addToSet: { viewedBy: userId } },
      { new: true }
    ).exec();
  }
}

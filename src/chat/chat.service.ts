import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Message.name) private readonly messageModel: Model<MessageDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async saveMessage(senderId: string, receiverId: string, messageText: string, type: string = 'text', invoiceAmount?: number): Promise<Message> {
    const newMessage = new this.messageModel({
      senderId,
      receiverId,
      messageText,
      read: false,
      type,
      ...(type === 'invoice' ? { invoiceAmount, invoiceStatus: 'unpaid' } : {})
    });
    return newMessage.save();
  }

  async getConversationHistory(userId1: string, userId2: string): Promise<MessageDocument[]> {
    return this.messageModel.find({
      $or: [
        { senderId: userId1, receiverId: userId2 },
        { senderId: userId2, receiverId: userId1 }
      ]
    })
    .sort({ createdAt: 1 })
    .exec();
  }

  async getChatList(userId: string): Promise<any[]> {
    // Find all messages sent or received by this user
    const messages = await this.messageModel.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    })
    .sort({ createdAt: -1 })
    .exec();

    const activeChatsMap = new Map<string, { lastMessage: string; timestamp: Date; unread: boolean }>();

    for (const msg of messages) {
      const otherUser = msg.senderId === userId ? msg.receiverId : msg.senderId;
      if (!activeChatsMap.has(otherUser)) {
        activeChatsMap.set(otherUser, {
          lastMessage: msg.messageText,
          timestamp: msg.createdAt,
          unread: !msg.read && msg.receiverId === userId
        });
      }
    }

    const chatList = [];
    for (const [otherUserId, chatInfo] of activeChatsMap.entries()) {
      let userDetails = null;
      try {
        userDetails = await this.userModel.findById(otherUserId).exec() || await this.userModel.findOne({ _id: otherUserId }).exec();
      } catch (err) {}

      chatList.push({
        userId: otherUserId,
        fullName: userDetails?.fullName || `${userDetails?.firstName || ''} ${userDetails?.lastName || ''}`.trim() || 'Корбари UstoTJ',
        avatar: userDetails?.avatar || '',
        role: userDetails?.role || 'client',
        city: userDetails?.city || 'Душанбе',
        ...chatInfo
      });
    }

    return chatList;
  }

  async markAsRead(senderId: string, receiverId: string): Promise<void> {
    await this.messageModel.updateMany(
      { senderId, receiverId, read: false },
      { $set: { read: true } }
    ).exec();
  }

  async toggleReaction(messageId: string, userId: string, emoji: string): Promise<MessageDocument> {
    const message = await this.messageModel.findById(messageId).exec();
    if (!message) return null;

    if (!message.reactions) {
      message.reactions = [];
    }

    const existingReactionIndex = message.reactions.findIndex(r => r.userId === userId && r.emoji === emoji);

    if (existingReactionIndex >= 0) {
      // Remove reaction if it exists
      message.reactions.splice(existingReactionIndex, 1);
    } else {
      // Add reaction
      message.reactions.push({ userId, emoji });
    }

    return message.save();
  }
}

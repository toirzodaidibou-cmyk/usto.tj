import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @ApiOperation({ summary: 'Get chat conversation history between two users' })
  @Get('history/:userId1/:userId2')
  async getHistory(@Param('userId1') userId1: string, @Param('userId2') userId2: string) {
    return this.chatService.getConversationHistory(userId1, userId2);
  }

  @ApiOperation({ summary: 'Get list of active chats/contacts for a user' })
  @Get('list/:userId')
  async getChatList(@Param('userId') userId: string) {
    return this.chatService.getChatList(userId);
  }

  @ApiOperation({ summary: 'Mark all unread messages from a sender as read' })
  @Post('read/:senderId/:receiverId')
  async markRead(@Param('senderId') senderId: string, @Param('receiverId') receiverId: string) {
    await this.chatService.markAsRead(senderId, receiverId);
    return { success: true };
  }
}

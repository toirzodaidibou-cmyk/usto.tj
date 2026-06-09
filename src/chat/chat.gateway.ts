import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatService: ChatService) {}

  handleConnection(client: Socket) {
    console.log(`[Socket] Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`[Socket] Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join')
  handleJoin(client: Socket, userId: string) {
    console.log(`[Socket] User ${userId} joined room: ${userId}`);
    client.join(userId);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    client: Socket,
    payload: { senderId: string; receiverId: string; messageText: string; type?: string; invoiceAmount?: number },
  ) {
    console.log(`[Socket] Message from ${payload.senderId} to ${payload.receiverId}: ${payload.messageText}`);
    
    // Save message to database
    const savedMessage = await this.chatService.saveMessage(
      payload.senderId,
      payload.receiverId,
      payload.messageText,
      payload.type,
      payload.invoiceAmount
    );

    // Send message to both receiver and sender
    this.server.to(payload.receiverId).emit('newMessage', savedMessage);
    this.server.to(payload.senderId).emit('newMessage', savedMessage);
  }

  @SubscribeMessage('typing')
  handleTyping(
    client: Socket,
    payload: { senderId: string; receiverId: string; isTyping: boolean },
  ) {
    this.server.to(payload.receiverId).emit('userTyping', {
      senderId: payload.senderId,
      isTyping: payload.isTyping,
    });
  }

  @SubscribeMessage('toggleReaction')
  async handleToggleReaction(
    client: Socket,
    payload: { messageId: string; userId: string; emoji: string; receiverId: string },
  ) {
    const updatedMessage = await this.chatService.toggleReaction(payload.messageId, payload.userId, payload.emoji);
    if (updatedMessage) {
      // Broadcast to both users
      this.server.to(payload.userId).emit('reactionUpdated', updatedMessage);
      this.server.to(payload.receiverId).emit('reactionUpdated', updatedMessage);
    }
  }
}

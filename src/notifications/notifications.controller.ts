import { Controller, Get, Post, Body, UseGuards, Request, Param, Patch } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Request() req, @Body() data: any) {
    if (req.user.role !== 'admin') {
      throw new Error('Unauthorized');
    }
    return this.notificationsService.create(data, req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin')
  async findAllForAdmin(@Request() req) {
    if (req.user.role !== 'admin') {
      throw new Error('Unauthorized');
    }
    return this.notificationsService.findAllForAdmin();
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAllForUser(@Request() req) {
    return this.notificationsService.findAllForUser(req.user.sub, req.user.role);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/view')
  async markAsViewed(@Param('id') id: string, @Request() req) {
    return this.notificationsService.markAsViewed(id, req.user.sub);
  }
}

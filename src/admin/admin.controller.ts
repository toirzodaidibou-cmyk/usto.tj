import { Controller, Get, Param, Patch, Body, Delete } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  async getStats() {
    return this.adminService.getPlatformStats();
  }

  @Get('users')
  async getUsers() {
    return this.adminService.getAllUsers();
  }

  @Get('chats')
  async getChats() {
    return this.adminService.getChatMonitoring();
  }

  @Get('chats/:id')
  async getChatMessages(@Param('id') id: string) {
    return this.adminService.getChatMessages(id);
  }

  @Patch('users/:id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.adminService.verifyUserKyc(id, status);
  }

  @Patch('users/:id/role')
  async updateRole(@Param('id') id: string, @Body('role') role: string) {
    return this.adminService.updateUserRole(id, role);
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  @Patch('users/:id/badges')
  async updateBadges(@Param('id') id: string, @Body('badges') badges: string[]) {
    return this.adminService.updateUserBadges(id, badges);
  }
}

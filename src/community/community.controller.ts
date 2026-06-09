import { Controller, Get, Post, Body, Param, Req, UseGuards } from '@nestjs/common';
import { CommunityService } from './community.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('community')
@UseGuards(JwtAuthGuard)
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Post()
  async createPost(@Req() req, @Body('content') content: string) {
    return this.communityService.createPost(req.user.sub, content);
  }

  @Get()
  async getAllPosts() {
    return this.communityService.getAllPosts();
  }

  @Post(':id/like')
  async likePost(@Param('id') id: string, @Req() req) {
    return this.communityService.likePost(id, req.user.sub);
  }

  @Post(':id/comment')
  async addComment(@Param('id') id: string, @Req() req, @Body('text') text: string) {
    return this.communityService.addComment(id, req.user.sub, text);
  }
}

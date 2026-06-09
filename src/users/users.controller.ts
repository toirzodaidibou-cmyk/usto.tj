import { Controller, Patch, Body, UseGuards, Req, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update currently authenticated user details' })
  async updateMe(@Req() req: any, @Body() data: any) {
    const userId = req.user.sub;
    
    // Prevent malicious verification manipulation
    if (data.verificationStatus === 'verified' || data.verificationStatus === 'rejected') {
      delete data.verificationStatus;
    }
    
    return this.usersService.update(userId, data);
  }

  @Patch(':id/verify')
  @ApiOperation({ summary: 'Admin: Verify or reject KYC for a user' })
  async verifyKyc(@Param('id') id: string, @Body() data: { status: string }) {
    const updateData: any = { verificationStatus: data.status };
    
    if (data.status === 'verified') {
      const user = await this.usersService.findById(id);
      if (user) {
        const badges = user.badges || [];
        if (!badges.includes('verified')) {
          badges.push('verified');
        }
        updateData.badges = badges;
      }
    }
    
    return this.usersService.update(id, updateData);
  }
}

import { Controller, Get, Post, Body, UseGuards, Req, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RegisterMasterDto } from './dto/register-master.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new master profile' })
  async register(@Body() data: RegisterMasterDto) {
    return this.authService.registerMaster(data);
  }

  @Post('register-client')
  @ApiOperation({ summary: 'Register a new client profile' })
  async registerClient(@Body() data: any) {
    return this.authService.registerClient(data);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login / authenticate with phone number' })
  async login(@Body() body: { phone: string }) {
    if (!body.phone) {
      throw new UnauthorizedException('Phone number is required');
    }
    return this.authService.login(body.phone);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get currently authenticated user details' })
  async getMe(@Req() req: any) {
    const userId = req.user.sub;
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User session not found');
    }
    return user;
  }
}

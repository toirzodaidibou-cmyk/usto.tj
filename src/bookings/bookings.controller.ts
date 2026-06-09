import { Controller, Post, Get, Patch, Param, Body, UseGuards, Req, Query } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('bookings')
@ApiBearerAuth()
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  async create(@Req() req, @Body() dto: CreateBookingDto) {
    const clientId = req.user.sub;
    return this.bookingsService.create(clientId, dto);
  }

  @Get('client')
  async getClientBookings(@Req() req) {
    const clientId = req.user.sub;
    return this.bookingsService.findByClient(clientId);
  }

  @Get('master')
  async getMasterBookings(@Req() req) {
    const masterId = req.user.sub;
    return this.bookingsService.findByMaster(masterId);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.bookingsService.updateStatus(id, status);
  }
}

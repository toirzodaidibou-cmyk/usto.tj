import { Controller, Post, Get, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async create(@Req() req, @Body() dto: CreateReviewDto) {
    const clientId = req.user.sub;
    return this.reviewsService.create(clientId, dto);
  }

  @Get('master/:id')
  async getMasterReviews(@Param('id') id: string) {
    return this.reviewsService.findByMaster(id);
  }
}

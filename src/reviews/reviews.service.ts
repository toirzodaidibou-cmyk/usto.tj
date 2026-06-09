import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { UsersService } from '../users/users.service';
import { MastersService } from '../masters/masters.service';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private readonly reviewModel: Model<ReviewDocument>,
    private readonly usersService: UsersService,
    private readonly mastersService: MastersService,
  ) {}

  async create(client: string, dto: CreateReviewDto): Promise<ReviewDocument> {
    if (client === dto.master) {
      throw new BadRequestException('You cannot review your own profile');
    }

    const review = new this.reviewModel({
      client,
      master: dto.master,
      rating: dto.rating,
      comment: dto.comment,
    });
    const saved = await review.save();

    // Trigger update of master's rating & reviewsCount dynamically!
    await this.updateMasterRating(dto.master);

    return saved;
  }

  async findByMaster(master: string): Promise<any[]> {
    const reviews = await this.reviewModel.find({ master }).sort({ createdAt: -1 }).exec();
    const result = [];
    for (const r of reviews) {
      const clientUser = await this.usersService.findById(r.client);
      result.push({
        _id: r._id,
        id: r._id,
        client: r.client,
        master: r.master,
        rating: r.rating,
        comment: r.comment,
        date: r.date,
        createdAt: (r as any).createdAt,
        clientUser: clientUser ? {
          id: clientUser._id,
          firstName: clientUser.firstName,
          lastName: clientUser.lastName,
          fullName: clientUser.fullName,
          avatar: clientUser.avatar,
        } : null,
      });
    }
    return result;
  }

  private async updateMasterRating(masterId: string): Promise<void> {
    const reviews = await this.reviewModel.find({ master: masterId }).exec();
    if (reviews.length === 0) return;

    const reviewsCount = reviews.length;
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / reviewsCount;
    const ratingStr = avgRating.toFixed(1); // e.g. "4.8"

    await this.mastersService.update(masterId, {
      rating: ratingStr,
      reviewsCount: reviewsCount,
    });
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Master, MasterDocument } from './schemas/master.schema';
import { MasterPhoto, MasterPhotoDocument } from './schemas/master-photo.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

export interface MasterPhotoData {
  _id?: string;
  id?: string;
  masterId: string;
  url: string;
  createdAt?: string;
}

export interface MasterDetail {
  id?: string;
  _id?: string;
  userId: string;
  profession: string;
  experience: string;
  bio: string;
  workType: string;
  workingHours: string;
  Instagram: string;
  Telegram: string;
  WhatsApp: string;
  address: string;
  trustScore: number;
  completedJobs: number;
  rating: string;
  reviewsCount: number;
  followers: number;
  complaintsResolved: string;
  responseTime: string;
  isVerified: boolean;
  verificationStatus: string;
  createdAt?: string;
}

@Injectable()
export class MastersService {
  constructor(
    @InjectModel(Master.name) private readonly masterModel: Model<MasterDocument>,
    @InjectModel(MasterPhoto.name) private readonly photoModel: Model<MasterPhotoDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  // Master details
  async findByUserId(userId: string): Promise<MasterDocument | null> {
    return this.masterModel.findOne({ userId }).exec();
  }

  async create(detail: Omit<MasterDetail, 'id' | '_id' | 'createdAt'>): Promise<MasterDocument> {
    const existing = await this.findByUserId(detail.userId);
    if (existing) {
      return existing;
    }
    const created = new this.masterModel(detail);
    return created.save();
  }

  async update(userId: string, data: Partial<MasterDetail>): Promise<MasterDocument> {
    const existing = await this.findByUserId(userId);
    if (!existing) {
      return this.create({
        userId,
        profession: data.profession || 'Усто',
        experience: data.experience || '1 сол',
        bio: data.bio || 'Салом! Ман устои ботаҷриба дар соҳаи худам ҳастам.',
        workType: data.workType || 'Кор дар устохона',
        workingHours: data.workingHours || 'Дӯш - Шан, 09:00 - 18:00',
        Instagram: data.Instagram || '',
        Telegram: data.Telegram || '',
        WhatsApp: data.WhatsApp || '',
        address: data.address || '',
        trustScore: 98,
        completedJobs: 24,
        rating: '5.0',
        reviewsCount: 6,
        followers: 124,
        complaintsResolved: '100%',
        responseTime: '5 дақиқа',
        isVerified: true,
        verificationStatus: 'verified',
      });
    }

    const updated = await this.masterModel.findOneAndUpdate(
      { userId },
      { $set: data },
      { new: true }
    ).exec();

    if (!updated) {
      throw new NotFoundException(`Master detail with ID ${userId} not found`);
    }
    return updated;
  }

  async findAll(): Promise<any[]> {
    const masters = await this.masterModel.find().exec();
    const users = await this.userModel.find().exec();

    return masters.map(m => {
      const user = users.find(u => String(u._id || u.id) === String(m.userId));
      return {
        id: m.userId,
        _id: m.userId,
        userId: m.userId,
        fullName: user?.fullName || (user?.firstName ? `${user.firstName} ${user.lastName}` : 'Устои Санҷидашуда'),
        firstName: user?.firstName || 'Усто',
        lastName: user?.lastName || 'UstoTJ',
        phone: user?.phone || '',
        avatar: user?.avatar || '',
        city: user?.city || 'Душанбе',
        role: user?.role || 'master',
        passportPhoto: user?.passportPhoto || '',
        selfiePhoto: user?.selfiePhoto || '',
        profession: m.profession,
        experience: m.experience,
        bio: m.bio,
        workType: m.workType,
        workingHours: m.workingHours,
        Instagram: m.Instagram,
        Telegram: m.Telegram,
        WhatsApp: m.WhatsApp,
        address: m.address,
        trustScore: m.trustScore,
        completedJobs: m.completedJobs,
        rating: m.rating,
        reviewsCount: m.reviewsCount,
        followers: m.followers,
        complaintsResolved: m.complaintsResolved,
        responseTime: m.responseTime,
        isVerified: m.isVerified,
        verificationStatus: user?.verificationStatus || m.verificationStatus,
      };
    });
  }

  async findOneCombined(id: string): Promise<any | undefined> {
    let detail = await this.findByUserId(id);
    if (!detail) {
      // Try searching by master profile id
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        detail = await this.masterModel.findById(id).exec();
      }
    }
    if (!detail) return undefined;

    const userId = detail.userId;
    const user = await this.userModel.findById(userId).exec() || await this.userModel.findOne({ _id: userId }).exec();
    
    return {
      id: userId,
      _id: userId,
      userId: userId,
      masterProfileId: detail._id,
      fullName: user?.fullName || `${user?.firstName} ${user?.lastName}`,
      firstName: user?.firstName || 'Усто',
      lastName: user?.lastName || 'UstoTJ',
      phone: user?.phone || '',
      avatar: user?.avatar || '',
      city: user?.city || 'Душанбе',
      role: user?.role || 'master',
      passportPhoto: user?.passportPhoto || '',
      selfiePhoto: user?.selfiePhoto || '',
      profession: detail.profession,
      experience: detail.experience,
      bio: detail.bio,
      workType: detail.workType,
      workingHours: detail.workingHours,
      Instagram: detail.Instagram,
      Telegram: detail.Telegram,
      WhatsApp: detail.WhatsApp,
      address: detail.address,
      trustScore: detail.trustScore,
      completedJobs: detail.completedJobs,
      rating: detail.rating,
      reviewsCount: detail.reviewsCount,
      followers: detail.followers,
      complaintsResolved: detail.complaintsResolved,
      responseTime: detail.responseTime,
      isVerified: detail.isVerified,
      verificationStatus: user?.verificationStatus || detail.verificationStatus,
    };
  }

  // Portfolio Photos
  async getPhotos(masterId: string): Promise<MasterPhotoDocument[]> {
    return this.photoModel.find({ masterId }).exec();
  }

  async addPhoto(masterId: string, url: string): Promise<MasterPhotoDocument> {
    const newPhoto = new this.photoModel({ masterId, url });
    return newPhoto.save();
  }

  async deletePhoto(id: string, masterId: string): Promise<void> {
    const deleted = await this.photoModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw new NotFoundException(`Photo with ID ${id} not found for this master`);
    }
  }
}

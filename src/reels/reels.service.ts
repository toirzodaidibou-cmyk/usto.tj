import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Reel, ReelDocument } from './schemas/reel.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateReelDto } from './dto/create-reel.dto';

@Injectable()
export class ReelsService {
  constructor(
    @InjectModel(Reel.name) private readonly reelModel: Model<ReelDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  private async resolveRealAvatars(reel: any): Promise<any> {
    if (!reel) return reel;
    try {
      const users = await this.userModel.find().exec();

      // 1. Resolve master profile avatar
      if (reel.master) {
        const matchedUser = users.find(u => 
          String(u._id || u.id) === String(reel.master.id) ||
          String(u.phone).toLowerCase() === String(reel.master.id).toLowerCase() ||
          String(u.phone).toLowerCase() === String(reel.master.name).split(" ").pop()?.toLowerCase() ||
          (u.firstName && String(reel.master.name).toLowerCase().includes(u.firstName.toLowerCase()))
        );
        if (matchedUser && matchedUser.avatar) {
          reel.master.avatar = matchedUser.avatar;
        }
      }

      // 2. Resolve comments user avatars
      if (reel.commentsList && Array.isArray(reel.commentsList)) {
        reel.commentsList = reel.commentsList.map(c => {
          const matchedUser = users.find(u => 
            String(u.phone).toLowerCase() === String(c.name).split(" ").pop()?.toLowerCase() ||
            (u.firstName && String(c.name).toLowerCase().includes(u.firstName.toLowerCase()))
          );
          if (matchedUser && matchedUser.avatar) {
            return { ...c, avatar: matchedUser.avatar };
          }
          return c;
        });
      }
    } catch (err) {
      console.error("[ReelsService] Error resolving real avatars:", err);
    }
    return reel;
  }

  async create(createReelDto: CreateReelDto): Promise<ReelDocument> {
    const createdReel = new this.reelModel({
      ...createReelDto,
      likes: 0,
      comments: 0,
      shares: 0,
      commentsList: []
    });
    return createdReel.save();
  }

  async findAll(): Promise<any[]> {
    const reels = await this.reelModel.find().sort({ createdAt: -1 }).exec();
    const resolved = [];
    for (const r of reels) {
      resolved.push(await this.resolveRealAvatars(r.toObject()));
    }
    return resolved;
  }

  async findOne(id: string): Promise<any> {
    const reel = await this.reelModel.findById(id).exec() || await this.reelModel.findOne({ _id: id }).exec();
    if (!reel) {
      throw new NotFoundException(`Reel with ID ${id} not found`);
    }
    return this.resolveRealAvatars(reel.toObject());
  }

  async like(id: string): Promise<any> {
    const reel = await this.reelModel.findByIdAndUpdate(
      id,
      { $inc: { likes: 1 } },
      { new: true }
    ).exec();
    if (!reel) {
      throw new NotFoundException(`Reel with ID ${id} not found`);
    }
    return this.resolveRealAvatars(reel.toObject());
  }

  async unlike(id: string): Promise<any> {
    const current = await this.reelModel.findById(id).exec();
    if (!current) {
      throw new NotFoundException(`Reel with ID ${id} not found`);
    }
    const newLikes = (current.likes || 0) > 0 ? (current.likes - 1) : 0;
    const reel = await this.reelModel.findByIdAndUpdate(
      id,
      { $set: { likes: newLikes } },
      { new: true }
    ).exec();
    return this.resolveRealAvatars(reel.toObject());
  }

  async addComment(id: string, name: string, avatar: string, text: string): Promise<any> {
    const reel = await this.reelModel.findById(id).exec();
    if (!reel) {
      throw new NotFoundException(`Reel with ID ${id} not found`);
    }

    let resolvedAvatar = avatar;
    try {
      const matchedUser = await this.userModel.findOne({
        $or: [
          { phone: name.split(" ").pop() },
          { firstName: { $regex: new RegExp(name, 'i') } }
        ]
      }).exec();
      if (matchedUser && matchedUser.avatar) {
        resolvedAvatar = matchedUser.avatar;
      }
    } catch {}

    const newComment = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      name,
      avatar: resolvedAvatar,
      text,
      createdAt: new Date().toISOString()
    };

    await this.reelModel.findByIdAndUpdate(id, {
      $push: { commentsList: newComment },
      $inc: { comments: 1 }
    }).exec();

    return newComment;
  }

  async getComments(id: string): Promise<any[]> {
    const reel = await this.findOne(id);
    return reel.commentsList || [];
  }

  async delete(id: string): Promise<void> {
    const success = await this.reelModel.findByIdAndDelete(id).exec();
    if (!success) {
      throw new NotFoundException(`Reel with ID ${id} not found`);
    }
  }
}

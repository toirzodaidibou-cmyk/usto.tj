import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CommunityPost } from './schemas/post.schema';
import { UsersService } from '../users/users.service';

@Injectable()
export class CommunityService {
  constructor(
    @InjectModel(CommunityPost.name) private postModel: Model<CommunityPost>,
    private usersService: UsersService
  ) {}

  async createPost(authorId: string, content: string) {
    const post = new this.postModel({ author: authorId, content });
    return post.save();
  }

  async getAllPosts() {
    const posts = await this.postModel.find().sort({ createdAt: -1 }).exec();
    const result = [];
    for (const p of posts) {
      const author = await this.usersService.findById(p.author);
      result.push({
        _id: p._id,
        content: p.content,
        likes: p.likes,
        comments: p.comments,
        createdAt: (p as any).createdAt,
        author: author ? {
          id: author._id,
          fullName: author.fullName,
          avatar: author.avatar,
          profession: author.profession || 'Усто',
          city: author.city,
          isVerified: author.verificationStatus === 'verified'
        } : null
      });
    }
    return result;
  }

  async likePost(postId: string, userId: string) {
    const post = await this.postModel.findById(postId);
    if (!post) return null;
    const index = post.likes.indexOf(userId);
    if (index === -1) {
      post.likes.push(userId);
    } else {
      post.likes.splice(index, 1);
    }
    return post.save();
  }

  async addComment(postId: string, userId: string, text: string) {
    const post = await this.postModel.findById(postId);
    if (!post) return null;
    
    const author = await this.usersService.findById(userId);
    post.comments.push({
      id: new Date().getTime().toString(),
      authorId: userId,
      authorName: author?.fullName || 'Усто',
      avatar: author?.avatar,
      text,
      createdAt: new Date()
    });
    
    return post.save();
  }
}

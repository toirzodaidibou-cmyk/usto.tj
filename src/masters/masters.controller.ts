import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UseGuards,
  Req,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { MastersService } from './masters.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Masters')
@Controller('masters')
export class MastersController {
  constructor(private readonly mastersService: MastersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all master profiles combined with user details' })
  async getAllMasters() {
    return this.mastersService.findAll();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current master profile details' })
  async getMyDetails(@Req() req: any) {
    const userId = req.user.sub;
    const detail = await this.mastersService.findByUserId(userId);
    if (!detail) {
      return this.mastersService.create({
        userId,
        profession: 'Усто',
        experience: '1 сол',
        bio: 'Салом! Ман устои ботаҷриба дар соҳаи худам ҳастам.',
        workType: 'Кор дар устохона',
        workingHours: 'Дӯш - Шан, 09:00 - 18:00',
        Instagram: '',
        Telegram: '',
        WhatsApp: '',
        address: '',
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
    return detail;
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current master profile details' })
  async updateMyDetails(@Req() req: any, @Body() data: any) {
    const userId = req.user.sub;
    return this.mastersService.update(userId, data);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get specific master profile by ID' })
  async getMasterById(@Param('id') id: string) {
    const master = await this.mastersService.findOneCombined(id);
    if (!master) {
      throw new NotFoundException(`Master with ID ${id} not found`);
    }
    return master;
  }

  @Get(':masterId/photos')
  @ApiOperation({ summary: 'Get portfolio photos for a master' })
  async getPhotos(@Param('masterId') masterId: string) {
    return this.mastersService.getPhotos(masterId);
  }

  @Post(':masterId/photos/upload')
  @ApiOperation({ summary: 'Upload photo to master portfolio' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        photo: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'portfolio');
          if (!existsSync(dir)) {
            mkdirSync(dir, { recursive: true });
          }
          cb(null, dir);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `portfolio-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          return cb(new Error('Only image files are allowed!'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB max
      },
    }),
  )
  async uploadPhoto(
    @Param('masterId') masterId: string,
    @UploadedFile() file: any,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    const url = `/uploads/portfolio/${file.filename}`;
    return this.mastersService.addPhoto(masterId, url);
  }

  @Delete(':masterId/photos/:photoId')
  @ApiOperation({ summary: 'Delete a master portfolio photo' })
  async deletePhoto(
    @Param('masterId') masterId: string,
    @Param('photoId') photoId: string,
  ) {
    await this.mastersService.deletePhoto(photoId, masterId);
    return { success: true };
  }
}

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Delete,
  Patch,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { ReelsService } from './reels.service';
import { CreateReelDto } from './dto/create-reel.dto';

@ApiTags('Reels')
@Controller('reels')
export class ReelsController {
  constructor(private readonly reelsService: ReelsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all reels' })
  async findAll() {
    return this.reelsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single reel by ID' })
  async findOne(@Param('id') id: string) {
    return this.reelsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new reel (JSON body with videoUrl)' })
  async create(@Body() createReelDto: CreateReelDto) {
    return this.reelsService.create(createReelDto);
  }

  @Post('upload')
  @ApiOperation({ summary: 'Upload a video file and create a reel' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        video: { type: 'string', format: 'binary' },
        title: { type: 'string' },
        description: { type: 'string' },
        master: { type: 'string', description: 'JSON stringified master object' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('video', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads', 'reels'),
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `reel-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('video/')) {
          return cb(new Error('Only video files are allowed!'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 100 * 1024 * 1024, // 100MB max
      },
    }),
  )
  async uploadAndCreate(
    @UploadedFile() file: any,
    @Body() body: { title: string; description?: string; master: string },
  ) {
    const videoUrl = `/uploads/reels/${file.filename}`;
    const masterData = JSON.parse(body.master);

    const createReelDto: CreateReelDto = {
      videoUrl,
      title: body.title,
      description: body.description || '',
      master: masterData,
    };

    return this.reelsService.create(createReelDto);
  }

  @Patch(':id/like')
  @ApiOperation({ summary: 'Like a reel' })
  async like(@Param('id') id: string) {
    return this.reelsService.like(id);
  }

  @Patch(':id/unlike')
  @ApiOperation({ summary: 'Unlike a reel' })
  async unlike(@Param('id') id: string) {
    return this.reelsService.unlike(id);
  }

  @Get(':id/comments')
  @ApiOperation({ summary: 'Get comments of a reel' })
  async getComments(@Param('id') id: string) {
    return this.reelsService.getComments(id);
  }

  @Post(':id/comments')
  @ApiOperation({ summary: 'Add a comment to a reel' })
  async addComment(
    @Param('id') id: string,
    @Body() body: { name: string; avatar: string; text: string },
  ) {
    return this.reelsService.addComment(id, body.name, body.avatar, body.text);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a reel' })
  async delete(@Param('id') id: string) {
    return this.reelsService.delete(id);
  }
}

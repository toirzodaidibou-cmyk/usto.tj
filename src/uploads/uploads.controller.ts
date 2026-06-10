import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

/* ── Helper: create multer storage for a given subdirectory ── */
function createStorage(subDir: string) {
  return diskStorage({
    destination: (_req, _file, cb) => {
      const dir = join(process.cwd(), 'uploads', subDir);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, `${subDir}-${uniqueSuffix}${extname(file.originalname)}`);
    },
  });
}

/* ── Helper: image-only file filter ── */
function imageFilter(_req: any, file: any, cb: any) {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image files are allowed!'), false);
  }
  cb(null, true);
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/* ── Swagger body schema helper ── */
function fileBodySchema(fieldName: string) {
  return {
    schema: {
      type: 'object',
      properties: {
        [fieldName]: { type: 'string', format: 'binary' },
      },
    },
  };
}

@ApiTags('Uploads')
@Controller('uploads')
export class UploadsController {

  /* ── Avatar ── */
  @Post('avatar')
  @ApiOperation({ summary: 'Upload avatar photo' })
  @ApiConsumes('multipart/form-data')
  @ApiBody(fileBodySchema('avatar'))
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: createStorage('avatars'),
      fileFilter: imageFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  async uploadAvatar(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('Avatar file is required');
    }
    return { url: `/uploads/avatars/${file.filename}` };
  }

  /* ── Passport / ID Document ── */
  @Post('passport')
  @ApiOperation({ summary: 'Upload passport / ID document photo' })
  @ApiConsumes('multipart/form-data')
  @ApiBody(fileBodySchema('passport'))
  @UseInterceptors(
    FileInterceptor('passport', {
      storage: createStorage('passports'),
      fileFilter: imageFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  async uploadPassport(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('Passport photo file is required');
    }
    return { url: `/uploads/passports/${file.filename}` };
  }

  /* ── Selfie with ID ── */
  @Post('selfie')
  @ApiOperation({ summary: 'Upload selfie with passport / ID' })
  @ApiConsumes('multipart/form-data')
  @ApiBody(fileBodySchema('selfie'))
  @UseInterceptors(
    FileInterceptor('selfie', {
      storage: createStorage('selfies'),
      fileFilter: imageFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  async uploadSelfie(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('Selfie file is required');
    }
    return { url: `/uploads/selfies/${file.filename}` };
  }

  /* ── Chat Image ── */
  @Post('chat-image')
  @ApiOperation({ summary: 'Upload image for chat' })
  @ApiConsumes('multipart/form-data')
  @ApiBody(fileBodySchema('image'))
  @UseInterceptors(
    FileInterceptor('image', {
      storage: createStorage('chat'),
      fileFilter: imageFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  async uploadChatImage(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }
    // Return absolute URL or path. Since frontend expects a path, let's return path.
    return { url: `http://localhost:5000/uploads/chat/${file.filename}` };
  }
}

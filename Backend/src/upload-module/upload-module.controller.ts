import { Controller, Post, UseInterceptors, UploadedFile, Get, Param, Res, Delete, HttpStatus, Req, UseGuards, Body, ValidationPipe } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Response } from 'express';
import * as path from 'path';
import { UploadModuleService } from './upload-module.service';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { UploadFileDto } from './dto/upload-file.dto';

@Controller('upload-module')
@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
export class UploadModuleController {
    constructor (
        private readonly filesService: UploadModuleService
    ){}
    
    @Post('upload/')
    @Permissions('create_consultation')
    @UseInterceptors(
        FileInterceptor('file', {
        storage: diskStorage({
            destination: path.join(process.cwd(), 'uploads/medical-results'),
            filename: (req, file, cb) => {
            const uniqueSuffix = `${(crypto.randomUUID())}${path.extname(file.originalname)}`;
            cb(null, uniqueSuffix);
            },
        }),
        fileFilter: (req, file, cb) => {
            if (!file.originalname.match(/\.(pdf)$/)) {
            return cb(new Error('Seuls les fichiers PDF sont autorisés!'), false);
            }
            cb(null, true);
        },
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
        }),
    )
  async uploadFile(@Body() body: UploadFileDto ,@UploadedFile() file: Express.Multer.File, @Req() req) {
    return this.filesService.saveFile(body.type, +body.consultation_id, file, req.user);
  }

  @Get(':filename')
  @Permissions('view_consultation_details')
  async downloadFile(@Param('filename') filename: string, @Req() req, @Res() res: Response) {
    const filePath = await this.filesService.getFile(filename, req.user);
    return res.status(HttpStatus.OK).sendFile(filePath);
  }

  @Delete(':document_id')
  @Permissions('delete_consultation')
  async deleteFile(@Param('document_id') documentId: string, @Req() req) {
    return this.filesService.deleteFile(+documentId, req.user);
  }
}

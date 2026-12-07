import { BadRequestException, HttpException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { never } from 'rxjs';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class UploadModuleService {
    constructor (private readonly databaseService: DatabaseService){}
    private uploadPath = path.join(process.cwd(), 'uploads/medical-results');
    private readonly logger = new Logger(UploadModuleService.name);

  async saveFile(type , consultation_id ,file: Express.Multer.File, user) {
    try{
        if(!type)
            throw new BadRequestException("Please provide the document type");
        if(!consultation_id)
            throw new BadRequestException("Please provide the document consultation Id");

        const consultation = await this.databaseService.consultation.findUnique({
            where: {
                consultationId: consultation_id
            }
        });
        if(!consultation)
            return new NotFoundException('Any consultation found');

        await this.databaseService.document.create({
            data: {
                type: type,
                filePath: file.filename,
                consultationId: consultation_id
            }
        })
        this.logger.log(`User ${user.userId} save new file ${file.filename}`);

        return {
            filename: file.filename,
            originalname: file.originalname,
            path: `/medical-files/${file.filename}`,
        };
    }catch (error){
        if(error instanceof HttpException)
            throw error
        console.error(error)
        throw new InternalServerErrorException('An internal error occurs');
    }
    
  }

  async getFile(filename: string, user) {
    const filePath = path.join(this.uploadPath, filename);
    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('Fichier introuvable');
    }
    this.logger.log(`User ${user.userId} download ${filename}`);
    return filePath;
  }

  async deleteFile(documentId: number, user) {
    try {
        console.log(documentId)
        const document = await this.databaseService.document.findFirst({
            where: {
                documentId: documentId
            }
        });
        if(!document){
            throw new NotFoundException('Document introuvable')
        }

        const filePath = path.join(this.uploadPath, document.filePath);
        console.log(filePath)

        if (!fs.existsSync(filePath)) {
            throw new NotFoundException('Fichier introuvable');
        }
        // Supprimer le fichier physiquement
        fs.unlinkSync(filePath);
        

        await this.databaseService.document.delete({
            where: {
                documentId: document?.documentId
            }
        })

        this.logger.log(`User ${user.userId} delete ${document.filePath}`);
        return { message: 'Fichier supprimé avec succès' };
    } catch (error) {
        if (error instanceof HttpException) throw error;
        console.error(error)
        throw new InternalServerErrorException('Erreur lors de la suppression du fichier');
    }
}

}

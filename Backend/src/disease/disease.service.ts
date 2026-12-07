import { Injectable, Param, NotFoundException, InternalServerErrorException, HttpException, Logger } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';


@Injectable()
export class DiseaseService {
    constructor (
        private databaseService: DatabaseService
    )
    { }
    private logger = new Logger(DiseaseService.name);
    async getAllDisease(searchTerms: string, user?: any){
        try{

            if(searchTerms) {
                return await this.databaseService.disease.findMany({
                        where:{
                            OR: [
                            {
                                codeCim11: {
                                    contains: searchTerms,
                                    mode: 'insensitive'
                                }
                            },
                            {
                                name: {
                                    contains: searchTerms,
                                    mode: 'insensitive'
                                }
                            }
                        ]
                        },
                        take: 50
                    });
            }
            this.logger.log(`User ${user.userId} fetch all disease information`);

            return await this.databaseService.disease.findMany({
                take: 100
            });

        }catch(error){
            console.error(error)
            throw new InternalServerErrorException('An internal error occurs');
        }
    }

    async findOneDisease(@Param('id') id: number, user?: any) {
        try {
            const disease = await this.databaseService.disease.findUnique({
                where: {
                    diseaseId: id
                }
            })
            if(!disease){
                throw new NotFoundException(" No disease found with this id");
            }
            this.logger.log(`User ${user.userId} fetch info about disease ${id}`)
            return disease;
        }catch(error){
            if( error instanceof HttpException){
                throw error
            }
            console.error(error)
            throw new InternalServerErrorException("An internal error occurs");
        }
    }
}

import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return "Bienvenue sur l'api de gestion des dossiers medicaux";
  }

  getHealth() {
    return {
      status: 'Up',
      timestamp: new Date().toISOString(),
      message: 'Service is running smoothly.',
    };
  }
}

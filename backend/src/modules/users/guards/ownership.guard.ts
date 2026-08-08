import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';
import { User } from '@/database/entities';

/**
 * Guard que verifica se o usuário está acessando seu próprio perfil
 * Extrai userId da rota (/users/:userId) e compara com usuário autenticado
 */
@Injectable()
export class OwnershipGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as User;
    const { userId } = request.params;

    // Usuário deve estar autenticado
    if (!user) {
      throw new ForbiddenException('Usuário não autenticado');
    }

    // Extrair userId de params
    if (!userId) {
      throw new BadRequestException('User ID não fornecido');
    }

    // Verificar se é o próprio perfil ou admin
    if (user.id !== userId) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este perfil',
      );
    }

    return true;
  }
}

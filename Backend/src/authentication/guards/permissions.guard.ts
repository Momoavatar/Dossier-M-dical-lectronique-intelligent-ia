import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permission.decorator';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private databaseService: DatabaseService,
  ) {}
  private readonly logger = new Logger(PermissionsGuard.name);

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true; // No permission required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.roleId) {
      this.logger.warn(
        `User ${user.userId} is not authenticated or missing role`,
      );
      throw new ForbiddenException('User not authenticated or missing role');
    }

    // Fetch all permissions for a user's role
    const roleWithActions = await this.databaseService.role.findUnique({
      where: { roleId: user.roleId },
      include: {
        RoleAction: {
          include: {
            action: true,
          },
        },
      },
    });

    const userPermissions = roleWithActions?.RoleAction.map(
      (ra) => ra.action.actionName,
    );

    const hasPermission = requiredPermissions.every((perm) =>
      userPermissions?.includes(perm),
    );

    if (!hasPermission) {
      this.logger.warn(
        `User ${user.userId} try to access to a ressource without permission`,
      );
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }

    return true;
  }
}

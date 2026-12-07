import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';

@Injectable()
export class RolesService {
  constructor(private readonly databaseService: DatabaseService) {}
  private readonly logger = new Logger(RolesService.name);

  async create(createRoleDto: CreateRoleDto, user: any) {
    try {
      // Vérifier si le rôle existe déjà
      const existingRole = await this.databaseService.role.findFirst({
        where: {
          roleName: createRoleDto.roleName.toUpperCase(),
        },
      });

      if (existingRole) {
        throw new ConflictException('Role name already exists');
      }

      // Créer le rôle
      const role = await this.databaseService.role.create({
        data: {
          roleName: createRoleDto.roleName.toUpperCase(),
          description: createRoleDto.description || '',
          status: createRoleDto.status ?? true,
        },
        include: {
          RoleAction: {
            include: {
              action: true,
            },
          },
        },
      });
      this.logger.log(
        `User ${user.userId} create a new role with id: ${role.roleId}`,
      );

      return {
        message: 'Role created successfully',
        data: role,
        statusCode: 201,
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async findAll() {
    try {
      const roles = await this.databaseService.role.findMany({
        select: {
          roleId: true,
          roleName: true,
          description: true,
          status: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return roles;
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async findEnabled() {
    try {
      const roles = await this.databaseService.role.findMany({
        select: {
          roleId: true,
          roleName: true,
          description: true,
          status: true,
        },
        where: {
          status: true,
        },
      });

      return roles;
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async findOne(roleId: number) {
    try {
      const role = await this.databaseService.role.findUnique({
        where: { roleId },
        select: {
          roleId: true,
          roleName: true,
          description: true,
          status: true,
          createdAt: true,
          RoleAction: {
            select: {
              action: {
                select: {
                  actionId: true,
                  actionName: true,
                },
              },
            },
          },
        },
      });

      if (!role) {
        throw new NotFoundException('Role not found');
      }

      return {
        data: role,
        statusCode: 200,
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async update(roleId: number, updateRoleDto: UpdateRoleDto, user: any) {
    try {
      // Vérifier si le rôle existe
      const existingRole = await this.databaseService.role.findUnique({
        where: { roleId },
      });

      if (!existingRole) {
        throw new NotFoundException('Role not found');
      }

      // Vérifier si le nouveau nom de rôle n'existe pas déjà
      if (updateRoleDto.roleName) {
        const roleWithSameName = await this.databaseService.role.findFirst({
          where: {
            roleName: updateRoleDto.roleName.toUpperCase(),
            NOT: { roleId },
          },
        });

        if (roleWithSameName) {
          throw new ConflictException('Role name already exists');
        }
      }

      // Mettre à jour le rôle
      const updatedRole = await this.databaseService.role.update({
        where: { roleId },
        data: {
          ...(updateRoleDto.roleName && {
            roleName: updateRoleDto.roleName.toUpperCase(),
          }),
          ...(updateRoleDto.description !== undefined && {
            description: updateRoleDto.description,
          }),
          ...(updateRoleDto.status !== undefined && {
            status: updateRoleDto.status,
          }),
        },
        include: {
          RoleAction: {
            include: {
              action: true,
            },
          },
        },
      });
      this.logger.log(`User ${user.userId} update the role ${roleId}`);

      return {
        message: 'Role updated successfully',
        data: updatedRole,
        statusCode: 200,
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async updateRoleStatus(roleId: number, status: boolean, user: any) {
    // Vérifier si le rôle existe
    const existingRole = await this.databaseService.role.findUnique({
      where: { roleId },
    });

    if (!existingRole) {
      throw new NotFoundException('Role not found');
    }

    // Mettre à jour le statut du rôle
    const updatedRole = await this.databaseService.role.update({
      where: { roleId },
      data: { status },
    });
    this.logger.log(
      `User ${user.userId} ${status ? 'enable' : 'disable'} role ${roleId}`,
    );

    return {
      message: 'Role status updated successfully',
      data: updatedRole,
      statusCode: 200,
    };
  }

  async assignPermissions(
    roleId: number,
    assignPermissionsDto: AssignPermissionsDto,
    user: any,
  ) {
    try {
      // Vérifier si le rôle existe
      const role = await this.databaseService.role.findUnique({
        where: { roleId },
      });

      if (!role) {
        throw new NotFoundException('Role not found');
      }

      // Vérifier si toutes les actions existent
      const actions = await this.databaseService.action.findMany({
        where: {
          actionId: {
            in: assignPermissionsDto.actionIds,
          },
        },
      });

      if (actions.length !== assignPermissionsDto.actionIds.length) {
        throw new BadRequestException('One or more actions do not exist');
      }

      // Ajouter les nouvelles permissions
      const roleActions = assignPermissionsDto.actionIds.map((actionId) => ({
        roleId,
        actionId,
      }));

      await this.databaseService.roleAction.createMany({
        data: roleActions,
      });

      // Récupérer le rôle avec ses nouvelles permissions
      const updatedRole = await this.databaseService.role.findUnique({
        where: { roleId },
        include: {
          RoleAction: {
            include: {
              action: {
                include: {
                  ModuleAction: {
                    include: {
                      module: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
      this.logger.log(
        `User ${user.userId} assign permission to role ${roleId}`,
      );
      return {
        message: 'Permissions assigned successfully',
        data: updatedRole,
        statusCode: 200,
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async revokePermissions(
    roleId: number,
    assignPermissionsDto: AssignPermissionsDto,
    user: any,
  ) {
    try {
      // Vérifier si le rôle existe
      const role = await this.databaseService.role.findUnique({
        where: { roleId },
      });

      if (!role) {
        throw new NotFoundException('Role not found');
      }

      // Supprimer les permissions spécifiées
      await this.databaseService.roleAction.deleteMany({
        where: {
          roleId,
          actionId: {
            in: assignPermissionsDto.actionIds,
          },
        },
      });

      // Récupérer le rôle avec ses permissions restantes
      const updatedRole = await this.databaseService.role.findUnique({
        where: { roleId },
        include: {
          RoleAction: {
            include: {
              action: {
                include: {
                  ModuleAction: {
                    include: {
                      module: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      this.logger.log(
        `User ${user.userId} revoke permission from role ${roleId}`,
      );
      return {
        message: 'Permissions revoked successfully',
        data: updatedRole,
        statusCode: 200,
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async getRolePermissions(roleId: number) {
    try {
      const role = await this.databaseService.role.findUnique({
        where: { roleId },
        include: {
          RoleAction: {
            include: {
              action: {
                include: {
                  ModuleAction: {
                    include: {
                      module: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!role) {
        throw new NotFoundException('Role not found');
      }

      // Organiser les permissions par module
      const permissionsByModule = role.RoleAction.reduce(
        (acc, roleAction) => {
          const action = roleAction.action;

          action.ModuleAction.forEach((moduleAction) => {
            const moduleName = moduleAction.module.moduleName;

            if (!acc[moduleName]) {
              acc[moduleName] = [];
            }

            acc[moduleName].push({
              actionId: action.actionId,
              actionName: action.actionName,
            });
          });

          return acc;
        },
        {} as Record<string, Array<{ actionId: number; actionName: string }>>,
      );

      return {
        data: {
          role: {
            roleId: role.roleId,
            roleName: role.roleName,
            description: role.description,
          },
          permissionsByModule,
        },
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async getAllPermissionsByModule() {
    try {
      const modules = await this.databaseService.module.findMany({
        include: {
          ModuleAction: {
            include: {
              action: true,
            },
          },
        },
      });

      // Formater le résultat pour frontend (comme le PermissionModal l'attend)
      const permissionsByModule = modules.reduce(
        (acc, mod) => {
          acc[mod.moduleName] = mod.ModuleAction.map((moduleAction) => ({
            actionId: moduleAction.action.actionId,
            actionName: moduleAction.action.actionName,
          }));
          return acc;
        },
        {} as Record<string, Array<{ actionId: number; actionName: string }>>,
      );

      return {
        message: 'All permissions retrieved successfully',
        data: permissionsByModule,
        statusCode: 200,
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }
}

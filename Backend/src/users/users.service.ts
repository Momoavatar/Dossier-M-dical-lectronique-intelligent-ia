import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { DatabaseService } from 'src/database/database.service';
import * as brcypt from 'bcrypt';
import generatePassword from 'src/utils/password.generator';

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}
  private readonly logger = new Logger(UsersService.name);

  async create(user: CreateUserDto, reqUser: any) {
    try {
      user.username = user.username.toLowerCase();
      const email = user.email?.toLowerCase();
      const foundEmail = await this.databaseService.user.findUnique({
        where: { email },
      });
      const username = user.username?.toLowerCase();
      const foundUsername = await this.databaseService.user.findFirst({
        where: { username },
      });
      if (foundEmail || foundUsername) {
        console.log('email or username already in use');
        throw new ConflictException('email or username already used');
      }

      const salt = 10;
      const passwordRaw = generatePassword(12, true, true, false);
      console.log(passwordRaw);
      const hash = await brcypt.hashSync(passwordRaw, salt);

      const newUser = await this.databaseService.user.create({
        data: {
          username: username,
          email: email,
          numeroTel: user.numeroTel,
          password: hash,
          sexe: user.sexe,
          roleId: user.roleId,
        },
      });

      this.logger.log(
        `User ${reqUser?.userId || 'Anonymous'} created new user ${newUser.userId} with role ${newUser.roleId}`,
      );
      return {
        message: 'User created successfully',
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async findAll() {
    try {
      return await this.databaseService.user.findMany({
        select: {
          userId: true,
          email: true,
          username: true,
          numeroTel: true,
          status: true,
          sexe: true,
          createdAt: true,
          updatedAt: true,
          roleId: true,
          role: {
            select: {
              roleName: true,
            },
          },
        },
        orderBy: {
          userId: 'asc',
        },
      });
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async findOne(id: number, user: any) {
    try {
      const userId = id;

      this.logger.log(
        `User ${user?.userId || 'Anonymous'} got info about user ${id}`,
      );
      return await this.databaseService.user.findUnique({
        where: { userId },
        select: {
          userId: true,
          email: true,
          username: true,
          numeroTel: true,
          status: true,
          sexe: true,
          createdAt: true,
          updatedAt: true,
          roleId: true,
          role: {
            select: {
              roleName: true,
            },
          },
        },
      });
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async update(id: number, updateUserDto: UpdateUserDto, user: any) {
    try {
      const userId = id;
      const foundUser = await this.databaseService.user.findUnique({
        where: { userId },
      });
      if (!foundUser) {
        console.log(`no user found with id ${userId}`);
        throw new NotFoundException('no user found for this id');
      }

      if (updateUserDto.email) {
        updateUserDto.email = updateUserDto.email.toLowerCase();
        const foundEmail = await this.databaseService.user.findUnique({
          where: { email: updateUserDto.email },
        });
        if (foundEmail && foundEmail.userId !== userId) {
          throw new ConflictException('email already used');
        }
      }

      if (updateUserDto.username) {
        updateUserDto.username = updateUserDto.username.toLowerCase();
        const foundUsername = await this.databaseService.user.findFirst({
          where: { username: updateUserDto.username },
        });
        if (foundUsername && foundUsername.userId !== userId) {
          throw new ConflictException('username already used');
        }
      }

      await this.databaseService.user.update({
        where: { userId },
        data: updateUserDto,
      });

      this.logger.log(`User ${user.userId} updated user ${id}`);
      return {
        message: `User #${id} updated successfully`,
        statusCode: 200,
      };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async toggleStatus(userId: number, user?: any) {
    const foundUser = await this.databaseService.user.findUnique({
      where: { userId },
    });
    if (foundUser?.failedLoginAttemps === 3 && foundUser?.status === false) {
      foundUser.failedLoginAttemps = 0;
    }

    if (foundUser) {
      foundUser.status = !foundUser.status;
      await this.databaseService.user.update({
        where: { userId },
        data: foundUser,
      });
      this.logger.log(
        `User ${user?.sub || 'Anonymous'} changed the status of user with id ${userId}`,
      );
    }

    return {
      message: `User #${userId} ${!foundUser?.status ? 'deactivated' : 'activated'} successfully`,
      statusCode: 200,
    };
  }

  // This new service retrives session informations
  async getSessionInfo(user?: any) {
    try {
      const sessionInfo = await this.databaseService.loginSession.findMany({
        select: {
          id: true,
          userId: true,
          isActive: true,
          verified: true,
          createdAt: true,
          ipAddress: true,
          browser: true,
          user: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      this.logger.log(
        `User ${user?.userId || 'Anonymous'} retrives session infos`,
      );
      return sessionInfo;
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async getAuditLogs(user?: any) {
    try {
      const auditLog = await this.databaseService.auditLog.findMany({
        orderBy: {
          createdAt: 'desc',
        },
      });

      this.logger.log(
        `User ${user?.userId || 'Anonymous'} fetched the audit logs`,
      );
      return auditLog;
    } catch (error) {}
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import {
  CreateTaskDto,
  UpdateTaskDto,
  ListTasksQuery,
} from '../../../../../libs/data/tasks-dto';
import { RolesAllowed } from '../../../../../libs/auth/decorator/roles.decorator';
import { RolesGuard } from '../../../../../libs/auth/guards/roles.guard';
import { Role } from '../../../../../libs/data/roles';
import { JwtAuthGuard } from '../auth/jwt.guard';

function orgScopedQuery(q: ListTasksQuery, headers: Record<string, any>) {
  if (!q.org && headers['x-org-id']) q.org = String(headers['x-org-id']);
  return q;
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
@UseGuards(RolesGuard)
export class TasksController {
  constructor(private readonly service: TasksService) {}

  @Get()
  @RolesAllowed([Role.OWNER, Role.ADMIN, Role.VIEWER])
  list(@Headers() headers: Record<string, any>, @Query() q: ListTasksQuery) {
    return this.service.list(
      {
        userId: (headers['x-user-id'] as string) || 'anon',
        orgId: headers['x-org-id'] as string | undefined,
        role: (headers['x-role'] as string | undefined)?.toUpperCase() as
          | Role
          | undefined,
      },
      orgScopedQuery(q, headers)
    );
  }

  @Post()
  @RolesAllowed([Role.OWNER, Role.ADMIN])
  create(@Headers() headers: Record<string, any>, @Body() body: CreateTaskDto) {
    return this.service.create(
      {
        userId: (headers['x-user-id'] as string) || 'No ID',
        orgId: headers['x-org-id'] as string | undefined,
        role: (headers['x-role'] as string | undefined)?.toUpperCase() as
          | Role
          | undefined,
      },
      body
    );
  }

  @Put(':id')
  @RolesAllowed([Role.OWNER, Role.ADMIN])
  update(
    @Headers() headers: Record<string, any>,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: UpdateTaskDto
  ) {
    return this.service.update(
      {
        userId: (headers['x-user-id'] as string) || 'anon',
        orgId: headers['x-org-id'] as string | undefined,
        role: (headers['x-role'] as string | undefined)?.toUpperCase() as
          | Role
          | undefined,
      },
      id,
      body
    );
  }

  @Delete(':id')
  @RolesAllowed([Role.OWNER, Role.ADMIN])
  delete(
    @Headers() headers: Record<string, any>,
    @Param('id', new ParseUUIDPipe()) id: string
  ) {
    return this.service.remove(
      {
        userId: (headers['x-user-id'] as string) || 'anon',
        orgId: headers['x-org-id'] as string | undefined,
        role: (headers['x-role'] as string | undefined)?.toUpperCase() as
          | Role
          | undefined,
      },
      id
    );
  }
}

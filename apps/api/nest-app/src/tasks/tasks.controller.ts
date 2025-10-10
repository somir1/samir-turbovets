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
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import {
  CreateTaskDto,
  UpdateTaskDto,
  ListTasksQuery,
  TaskStatus,
} from '../../../../../libs/data/tasks-dto';
import { RolesAllowed } from '../../../../../libs/auth/decorator/roles.decorator';
import { RolesGuard } from '../../../../../libs/auth/guards/roles.guard';
import { Role } from '../../../../../libs/data/roles';
import { JwtAuthGuard } from '../auth/jwt.guard';

function orgScopedQuery(q: ListTasksQuery, headers: Record<string, any>) {
  if (!q.org && headers['x-org-id']) q.org = String(headers['x-org-id']);
  return q;
}

@ApiTags('tasks')
@ApiBearerAuth('bearer') // matches the name you used in DocumentBuilder.addBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly service: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List tasks (scoped to user/org)' })
  @ApiOkResponse({ description: 'Paginated list of tasks' })
  @ApiQuery({ name: 'status', required: false, enum: TaskStatus })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({
    name: 'org',
    required: false,
    type: String,
    description: 'Organization ID',
  })
  @ApiQuery({ name: 'sort', required: false, example: 'createdAt:desc' })
  @ApiQuery({ name: 'limit', required: false, example: 25 })
  @ApiQuery({ name: 'offset', required: false, example: 0 })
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
  @ApiOperation({ summary: 'Create a task' })
  @ApiCreatedResponse({ description: 'Task created' })
  @ApiBody({ type: CreateTaskDto })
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
  @ApiOperation({ summary: 'Update a task' })
  @ApiOkResponse({ description: 'Task updated' })
  @ApiParam({ name: 'id', description: 'Task ID (uuid)' })
  @ApiBody({ type: UpdateTaskDto })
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
  @ApiOperation({ summary: 'Delete a task' })
  @ApiOkResponse({ description: 'Task deleted' })
  @ApiParam({ name: 'id', description: 'Task ID (uuid)' })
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

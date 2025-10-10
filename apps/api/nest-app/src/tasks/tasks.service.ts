import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions } from 'typeorm';
import { Task } from '../entities/task.entity';
import { Organization } from '../entities/organization.entity';
import {
  CreateTaskDto,
  UpdateTaskDto,
  ListTasksQuery,
  TaskStatus,
} from '../../../../../libs/data/tasks-dto';
import { Role } from '@data';

type RequestCtx = { userId: string; orgId?: string; role?: Role };

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private tasks: Repository<Task>,
    @InjectRepository(Organization) private orgs: Repository<Organization>
  ) {}

  private async ensureDefaultOrg() {
    let org = await this.orgs.findOne({ where: { name: 'Default Org' } });
    if (!org)
      org = await this.orgs.save(this.orgs.create({ name: 'Default Org' }));
    return org;
  }

  async list(
    ctx: { userId: string; orgId?: string; role?: Role },
    q: ListTasksQuery
  ) {
    const where: any = {};
    const orgId = q.org ?? ctx.orgId;
    if (orgId) where.organization = { id: orgId };

    if (q.status) where.status = q.status;
    if (q.category) where.category = q.category;

    const order: Record<string, 'ASC' | 'DESC'> = {};
    if (q.sort) {
      const [field, dir] = q.sort.split(':');
      if (field) order[field] = dir?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    } else {
      order.createdAt = 'DESC';
    }

    const limit = q.limit ? Math.min(Number(q.limit), 100) : 25;
    const offset = q.offset ? Math.max(Number(q.offset), 0) : 0;

    const options: FindManyOptions<Task> = {
      where,
      order,
      take: limit,
      skip: offset,
    };
    const [rows, total] = await this.tasks.findAndCount(options);
    return { data: rows, total, limit, offset };
  }

  async create(ctx: RequestCtx, dto: CreateTaskDto) {
    const targetOrg =
      (dto.organizationId &&
        (await this.orgs.findOne({ where: { id: dto.organizationId } }))) ||
      (ctx.orgId && (await this.orgs.findOne({ where: { id: ctx.orgId } }))) ||
      (await this.ensureDefaultOrg());

    if (!targetOrg) {
      throw new NotFoundException('Organization not found');
    }

    if (ctx.orgId && targetOrg.id !== ctx.orgId) {
      throw new ForbiddenException('Cross-organization create not allowed');
    }

    const task = this.tasks.create({
      title: dto.title,
      description: dto.description,
      category: dto.category,
      status: dto.status ?? TaskStatus.TODO,
      organization: targetOrg,
      createdByUserId: ctx.userId || 'Default User',
    });

    return this.tasks.save(task);
  }

  async update(
    ctx: { userId: string; orgId?: string; role?: Role },
    id: string,
    body: UpdateTaskDto
  ) {
    const existing = await this.tasks.findOne({
      where: { id },
      relations: ['organization'],
    });

    if (!existing) throw new NotFoundException('Task not found');

    const taskOrgId = existing.organization?.id;
    if (!ctx.orgId || ctx.orgId !== taskOrgId) {
      throw new ForbiddenException('Cross-organization update not allowed');
    }

    Object.assign(existing, body);
    await this.tasks.save(existing);
    return existing;
  }

  async remove(
    ctx: { userId: string; orgId?: string; role?: Role },
    id: string
  ) {
    const existing = await this.tasks.findOne({
      where: { id },
      relations: ['organization'],
    });
    if (!existing) throw new NotFoundException('Task not found');

    const taskOrgId = existing.organization?.id;
    if (!ctx.orgId || ctx.orgId !== taskOrgId) {
      throw new ForbiddenException('Cross-organization delete not allowed');
    }

    await this.tasks.delete(id);
    return { ok: true };
  }
}

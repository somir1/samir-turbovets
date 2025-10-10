import { Injectable, NotFoundException } from '@nestjs/common';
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

  async list(q: ListTasksQuery) {
    const where: any = {};
    if (q.org) where.organization = { id: q.org };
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

  async create(dto: CreateTaskDto) {
    const org = dto.organizationId
      ? await this.orgs.findOne({ where: { id: dto.organizationId } })
      : await this.ensureDefaultOrg();
    if (!org) throw new NotFoundException('Organization not found');

    const task = this.tasks.create({
      title: dto.title,
      description: dto.description,
      category: dto.category,
      status: dto.status ?? TaskStatus.TODO,
      organization: org,
      createdByUserId: 'no user',
    });
    return this.tasks.save(task);
  }

  async update(id: string, dto: UpdateTaskDto) {
    const existing = await this.tasks.findOne({ where: { id } });
    if (!existing) throw new NotFoundException('Task not found');
    await this.tasks.update(id, dto);
    return this.tasks.findOneByOrFail({ id });
  }

  async remove(id: string) {
    const existing = await this.tasks.findOne({ where: { id } });
    if (!existing) throw new NotFoundException('Task not found');
    await this.tasks.delete(id);
    return `Task with ID ${id} has been deleted`;
  }
}

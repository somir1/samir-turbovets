import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '../config/config.module';
import { DatabaseModule } from '../database/database.module';
import { EntitiesModule } from '../entities/entities.module';
import { TasksModule } from '../tasks/tasks.module';

@Module({
  imports: [ConfigModule, DatabaseModule, EntitiesModule, TasksModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DB_FILE || 'apps/api/nest-app/dev.sqlite',
      autoLoadEntities: true,
      synchronize: true,
      logging: false,
    }),
  ],
})
export class DatabaseModule {}

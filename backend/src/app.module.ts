import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { AccountsModule } from './modules/accounts/accounts.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { User, RefreshToken, PasswordResetToken, AuditLog, Category, Account, Payment } from './database/entities';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: Number(configService.get('DB_PORT', 5432)),
        username: configService.get('DB_USERNAME', 'finora'),
        password: configService.get('DB_PASSWORD', 'finora_dev_password'),
        database: configService.get('DB_NAME', 'finora_dev'),
        entities: [User, RefreshToken, PasswordResetToken, AuditLog, Category, Account, Payment],
        migrations: ['dist/database/migrations/*{.ts,.js}'],
        migrationsTableName: 'typeorm_migrations',
        synchronize: false,
        logging: configService.get('NODE_ENV') !== 'production',
      }),
    }),
    AuthModule,
    UsersModule,
    CategoriesModule,
    AccountsModule,
    DashboardModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

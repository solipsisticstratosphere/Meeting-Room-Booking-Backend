import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RoomsModule } from './rooms/rooms.module';
import { BookingsModule } from './bookings/bookings.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const dbName = configService.get('DB_NAME');
        const dbHost = configService.get('DB_HOST');
        const dbPort = parseInt(configService.get('DB_PORT') || '5432');
        const dbUser = configService.get('DB_USER');
        const dbPassword = configService.get('DB_PASSWORD');

        try {
          const { DataSource } = await import('typeorm');
          
          const adminDataSource = new DataSource({
            type: 'postgres',
            host: dbHost,
            port: dbPort,
            username: dbUser,
            password: dbPassword,
            database: 'postgres',
          });

          await adminDataSource.initialize();
          
          const result = await adminDataSource.query(
            `SELECT 1 FROM pg_database WHERE datname = $1`,
            [dbName]
          );
          
          if (result.length === 0) {
            const escapedDbName = dbName.replace(/"/g, '""');
            await adminDataSource.query(`CREATE DATABASE "${escapedDbName}"`);
            console.log(`Database "${dbName}" created successfully`);
          }
          
          await adminDataSource.destroy();
        } catch (error) {
          console.warn('Failed to create database automatically:', error instanceof Error ? error.message : String(error));
        }

        const dataSourceOptions = {
          type: 'postgres' as const,
          host: dbHost,
          port: dbPort,
          username: dbUser,
          password: dbPassword,
          database: dbName,
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: true,
        };

        try {
          const { DataSource } = await import('typeorm');
          const tempDataSource = new DataSource(dataSourceOptions);
          await tempDataSource.initialize();
          
          const queryRunner = tempDataSource.createQueryRunner();
          const tableExists = await queryRunner.hasTable('bookings');
          
          if (tableExists) {
            const columns = await queryRunner.query(`
              SELECT column_name 
              FROM information_schema.columns 
              WHERE table_name = 'bookings' 
              AND column_name LIKE '%room%'
            `);
            
            if (columns.length > 0) {
              const roomColumnName = columns[0].column_name;
              const result = await queryRunner.query(
                `DELETE FROM bookings WHERE "${roomColumnName}" IS NULL`
              );
              if (result > 0) {
                console.log(`Automatically deleted ${result} records with NULL ${roomColumnName}`);
              }
            }
          }
          
          await queryRunner.release();
          await tempDataSource.destroy();
        } catch (error) {
          console.warn('Failed to perform automatic cleanup:', error instanceof Error ? error.message : String(error));
        }

        return dataSourceOptions;
      },
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    RoomsModule,
    BookingsModule,
  ],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Puro app e config available hobe
      envFilePath: '.env',
    }),
    // MongooseModule async vabe config load korbe
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'), // .env theke URL nibe
      }),
      inject: [ConfigService],
    }),
    JwtModule.register({ global: true, secret: '123'}),
    AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
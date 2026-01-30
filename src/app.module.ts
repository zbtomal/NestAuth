import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://127.0.0.1:27017/AuthExDB'),
    JwtModule.register({ global: true, secret: '123'}),
    AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
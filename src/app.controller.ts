import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { AuthGuard } from './guards/auth.guard';


@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @UseGuards(AuthGuard)
  @Get()
  protectTest(@Req() req) {
    return { message: "Access granted!", userId: req.userId};
  }

  // @Get()
  // getHello(): string {
  //   return this.appService.getHello();
  // }
}

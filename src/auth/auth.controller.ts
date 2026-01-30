import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dtos/signup.dto';


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // TODO  POST SIGNUP
  @Post('signup') // auth/signup
  async signUp(@Body() signupData: SignUpDto) {
    
  }

  // TODO POST LOGIN

  // POST Refresh token
} 

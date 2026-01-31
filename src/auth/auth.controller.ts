import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dtos/signup.dto';
import { LoginDto } from './dtos/login.dto';
import { RefreshTokenDto } from './dtos/refresh-token.dto'


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // TODO  POST SIGNUP
  @Post('signup') // auth/signup
  async signUp(@Body() signupData: SignUpDto) {
    return this.authService.signup(signupData)
  }

  // TODO POST LOGIN
  @Post('login')
  async login(@Body() credentials: LoginDto) {
    return this.authService.login(credentials);
  }

  // POST Refresh token
  @Post('refresh')
  async refreshTokens(@Body() refreshTokenDto: RefreshTokenDto){
    return this.authService.refreshTokens(refreshTokenDto.refreshToken);
  }

  //TODO: POST Change password

  //TODO: Forgot Password

  // TODO: Reset Password
} 

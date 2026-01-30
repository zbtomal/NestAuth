import { Injectable } from '@nestjs/common';
import { SignUpDto } from './dtos/signup.dto';

@Injectable()
export class AuthService {
  async signup(signupData: SignUpDto) {
    
  }
}

import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { SignUpDto } from './dtos/signup.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dtos/login.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private UserModel: Model<User>,
    private jwtService: JwtService
  ) {}

  async signup(signupData: SignUpDto) {
    const {email, password, name } = signupData;

    // check if email is in use
    const emailInUse = await this.UserModel.findOne({
      email: signupData.email,
    })

    if (emailInUse) {
      throw new BadRequestException(`${signupData.email} is already registered. Plz enter a new email`)
    }

    // Hash Password
    const hashPassword = await bcrypt.hash(password, 10); 

    // Create User Document and save in MongoDB
    await this.UserModel.create({
      name,
      email,
      password: hashPassword,
    })

    return "User creation successful."
  }

  async login(credentials: LoginDto) {
    const { email, password } = credentials; 
    // if email exits
    const user = await this.UserModel.findOne({email})
    if (!user) {
      throw new UnauthorizedException(`Wrong credentials`)
    }

    // compare the password with the database
    const passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) {
      throw new UnauthorizedException(`Wrong credentials`)
    }

    //TODO: JWT
    this.jwtService.verify

    return "Successfully logged in"
  }

  async generateUserTokens(userId) {
    const accessToken = this.jwtService.sign({ userId }, {expiresIn: '1h'});

    return {
      accessToken,
    };
  }

}

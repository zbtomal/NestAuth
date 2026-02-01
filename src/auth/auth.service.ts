import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { SignUpDto } from './dtos/signup.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dtos/login.dto';
import { JwtService } from '@nestjs/jwt';
import { RefreshToken } from './schemas/refresh-token.schema';
import { v4 as uuidv4 } from 'uuid';
import { nanoid } from 'nanoid';
import { ResetToken } from './schemas/reset-token.schema';
import { MailService } from 'src/services/mail.service';



@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private UserModel: Model<User>,
    @InjectModel(RefreshToken.name) private RefreshTokenModel: Model<RefreshToken>,
    @InjectModel(ResetToken.name) private ResetTokenModel: Model<ResetToken>, 
    private jwtService: JwtService,
    private mailService: MailService,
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
    const token = await this.generateUserTokens(user._id)
    return {
      ...token,
      userId: user._id,
    }
  }

  async generateUserTokens(userId) {
    const accessToken = this.jwtService.sign({ userId }, {expiresIn: '1h'});
    const refreshToken = uuidv4()

    await this.storeRefreshToken(refreshToken, userId)
    return {
      accessToken,
      refreshToken,
    };
  }

  async storeRefreshToken(token: string, userId: string) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 3) 
    await this.RefreshTokenModel.updateOne(
      { userId },
      {$set: {token, expiryDate}},
      {
        upsert: true
      },
    )
  }
  
  async refreshTokens(refreshToken: string) {
    const token = await this.RefreshTokenModel.findOne({
      token: refreshToken,
      expiryDate: { $gte: new Date() },
    })

    if (!token) {
      throw new UnauthorizedException()
    }

    return this.generateUserTokens(token.userId)
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    // find the user 
    const user = await this.UserModel.findById(userId)
    if (!user) {
      throw new NotFoundException("User not found");
    }

    // compare the old password with the one in DB
    const passwordMatch = await bcrypt.compare(oldPassword, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException("Password didn't match. Try again");
    }

    const newPass = await bcrypt.hash(newPassword, 10)
    user.password = newPass;
    await user.save();
    return "Password has been successfully updated!"
  }

  async forgotPassword(email: string) {
    // find the user by email
    const user = await this.UserModel.findOne({email})
    if (user) {
      // generate password reset link
      const resetToken = nanoid(64);
      const expiryDate = new Date();
      await this.ResetTokenModel.create({
          token: resetToken,
          userId: user._id,
          expiryDate: expiryDate.setHours(expiryDate.getHours() + 1)
        });
      // send the link to the user via email (nodemailer)
      this.mailService.sendPasswordRequestEmail(email, resetToken)
    }
    return {message: "A reset link has been sent the email address. Please check the inbox."}
  }

  async resetPassword(newPass: string, resetToken: string) {
    return "Password has successfully been reset."
  }

  async googleLogin(req) {
    if (!req.user) {
      return 'No user from google';
    }

    const { email, firstName, lastName } = req.user;
    
    // check if the user exists
    let user = await this.UserModel.findOne({ email });

    if (!user) {
      // create new user
      user = await this.UserModel.create({
        email,
        name: `${firstName} ${lastName}`,
        // password not required
      });
    }

    // if the user exists or created, a token is generated
    const token = await this.generateUserTokens(user._id);
    return {
      message: 'User Info from Google',
      user: req.user,
      ...token,
      userId: user._id
    };
  }
}


// deploy
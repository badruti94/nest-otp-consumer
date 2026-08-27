import * as nodemailer from 'nodemailer';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OtpMailDto } from './dto/mail.dto';
import { Logger } from 'winston';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(
    private readonly configService: ConfigService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST'),
      port: this.configService.get<number>('MAIL_PORT'),
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASSWORD'),
      },
    });
  }

  async sendOtp(otpMail: OtpMailDto) {
    await this.transporter.sendMail({
      from: 'noreply@myapp.com',
      to: otpMail.email,
      subject: 'Kode OTP Register',
      text: `Kode OTP anda untuk register adalah : ${otpMail.otp}`,
    });
    this.logger.info(
      `[${MailService.name}] OTP terkirim ke email ${otpMail.email}`,
    );
  }
}

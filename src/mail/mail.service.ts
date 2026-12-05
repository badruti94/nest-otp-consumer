import * as nodemailer from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OtpMailDto } from './dto/mail.dto';
import { Logger } from 'winston';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class MailService implements OnModuleInit {
  private transporter: nodemailer.Transporter<SMTPTransport.SentMessageInfo>;
  private readonly fromAddress: string;

  constructor(
    private readonly configService: ConfigService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {
    const port = Number(this.configService.get<string>('MAIL_PORT') ?? 587);

    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST'),
      port,
      secure: port === 465,
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASSWORD'),
      },
    });

    const fromEmail = this.configService.get<string>('MAIL_FROM');
    const fromName =
      this.configService.get<string>('MAIL_FROM_NAME') ?? 'No Reply';

    this.fromAddress = fromEmail ? `"${fromName}" <${fromEmail}>` : '';
  }

  async onModuleInit(): Promise<void> {
    if (!this.fromAddress) {
      this.logger.error(
        `[${MailService.name}] MAIL_FROM belum diisi, email tidak akan terkirim`,
      );
      return;
    }

    try {
      await this.transporter.verify();
      this.logger.info(
        `[${MailService.name}] SMTP siap: ${this.configService.get<string>('MAIL_HOST')} sebagai ${this.fromAddress}`,
      );
    } catch (error) {
      this.logger.error(
        `[${MailService.name}] SMTP tidak bisa dihubungi, cek host/port/kredensial`,
        error,
      );
    }
  }

  async sendOtp(otpMail: OtpMailDto) {
    if (!this.fromAddress) {
      throw new Error('MAIL_FROM belum diisi, email OTP tidak bisa dikirim');
    }

    const info = await this.transporter.sendMail({
      from: this.fromAddress,
      to: otpMail.email,
      subject: 'Kode OTP Register',
      text: `Kode OTP anda untuk register adalah : ${otpMail.otp}`,
    });

    this.logger.info(
      `[${MailService.name}] OTP terkirim ke email ${otpMail.email} (id: ${info.messageId})`,
    );
  }
}

import { Controller, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { MailService } from './mail.service';
import { OtpMailDto } from './dto/mail.dto';
import { Logger } from 'winston';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Channel, Message } from 'amqplib';

@Controller('mail')
export class MailController {
  constructor(
    private readonly mailService: MailService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  @EventPattern('otp.email')
  async sendOtpEmail(
    @Payload() otpMail: OtpMailDto,
    @Ctx() context: RmqContext,
  ) {
    const channel = context.getChannelRef() as Channel;
    const originalMessage = context.getMessage() as Message;

    try {
      await this.mailService.sendOtp(otpMail);
      channel.ack(originalMessage);
    } catch (error) {
      this.logger.error(`Gagal mengirim email ke ${otpMail.email}`, error);
      channel.nack(originalMessage, false, false);
    }
  }
}

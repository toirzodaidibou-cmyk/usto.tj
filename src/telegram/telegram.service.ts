import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly botToken: string;
  private readonly chatIds: string[];

  constructor(private readonly configService: ConfigService) {
    this.botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN') || process.env.TELEGRAM_BOT_TOKEN;
    const rawChatId = this.configService.get<string>('TELEGRAM_CHAT_ID') || process.env.TELEGRAM_CHAT_ID;
    this.chatIds = rawChatId ? rawChatId.split(',').map(id => id.trim()) : [];
  }

  /**
   * Helper function to send message to configured Telegram chat IDs
   */
  private async sendMessage(text: string): Promise<void> {
    if (!this.botToken || this.chatIds.length === 0) {
      this.logger.warn('Telegram Bot Token or Chat ID not configured. Skipping sending notification.');
      this.logger.log(`[Notification Preview]:\n${text}`);
      return;
    }

    for (const chatId of this.chatIds) {
      try {
        const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: 'HTML',
          }),
        });

        if (!response.ok) {
          const body = await response.text();
          this.logger.error(`Failed to send Telegram message to ${chatId}: ${body}`);
        } else {
          this.logger.log(`Telegram notification successfully sent to ${chatId}`);
        }
      } catch (error) {
        this.logger.error(`Error sending Telegram message to ${chatId}:`, error);
      }
    }
  }

  /**
   * Send notification when a client creates a new booking request
   */
  async sendNewBookingNotification(data: {
    clientName: string;
    clientPhone: string;
    masterName: string;
    date: string;
    time: string;
    notes?: string;
  }): Promise<void> {
    const text = `
🆕 <b>ДАРХОСТИ НАВ БАРОИ БАНДКУНӢ (UstoTJ)</b>

👤 <b>Мизоҷ:</b> ${data.clientName}
📞 <b>Телефон:</b> <code>${data.clientPhone}</code>
🛠️ <b>Усто:</b> ${data.masterName}

📅 <b>Рӯз:</b> ${data.date}
⏰ <b>Соат:</b> ${data.time}
📝 <b>Эзоҳ:</b> <i>"${data.notes || 'бидуни эзоҳ'}"</i>

⚡️ <i>Лутфан ба панели шахсии худ даромада, дархостро қабул ё рад кунед!</i>
    `.trim();

    await this.sendMessage(text);
  }

  /**
   * Send notification when a master updates a booking status
   */
  async sendBookingStatusNotification(data: {
    clientName: string;
    masterName: string;
    date: string;
    time: string;
    status: 'accepted' | 'rejected' | 'completed';
  }): Promise<void> {
    const statusIcons = {
      accepted: '✅ <b>ҚАБУЛ ШУД</b>',
      rejected: '❌ <b>РАД ШУД</b>',
      completed: '🎉 <b>АНҶОМ ЁФТ</b>',
    };

    const statusText = statusIcons[data.status] || data.status.toUpperCase();

    const text = `
🔔 <b>ОГОҲИНОМАИ САТҲИ БАНДКУНӢ (UstoTJ)</b>

🛠️ <b>Усто:</b> ${data.masterName}
👤 <b>Мизоҷ:</b> ${data.clientName}
📅 <b>Рӯз:</b> ${data.date}
⏰ <b>Соат:</b> ${data.time}

📊 <b>Ҳолат:</b> ${statusText}

🙏 <i>Ташаккур барои истифодаи платформаи UstoTJ!</i>
    `.trim();

    await this.sendMessage(text);
  }
}

import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument } from './schemas/booking.schema';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UsersService } from '../users/users.service';
import { TelegramService } from '../telegram/telegram.service';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    @InjectModel(Booking.name) private readonly bookingModel: Model<BookingDocument>,
    private readonly usersService: UsersService,
    private readonly telegramService: TelegramService,
  ) {}

  async create(client: string, dto: CreateBookingDto): Promise<BookingDocument> {
    const masterUserCheck = await this.usersService.findById(dto.master);
    if (masterUserCheck && masterUserCheck.isAvailable === false) {
      throw new BadRequestException('Усто айни ҳол банд аст ва заявка қабул намекунад');
    }

    const booking = new this.bookingModel({
      client,
      master: dto.master,
      date: dto.date,
      time: dto.time,
      status: 'pending',
      notes: dto.notes || '',
    });
    const saved = await booking.save();

    // Trigger Telegram notification
    try {
      const clientUser = await this.usersService.findById(client);
      const masterUser = await this.usersService.findById(dto.master);
      if (clientUser && masterUser) {
        await this.telegramService.sendNewBookingNotification({
          clientName: clientUser.fullName,
          clientPhone: clientUser.phone,
          masterName: masterUser.fullName,
          date: dto.date,
          time: dto.time,
          notes: dto.notes,
        });
      }
    } catch (err) {
      this.logger.error('Failed to send Telegram booking notification:', err);
    }

    return saved;
  }

  async findByClient(client: string): Promise<any[]> {
    const bookings = await this.bookingModel.find({ client }).sort({ createdAt: -1 }).exec();
    const result = [];
    for (const b of bookings) {
      const masterUser = await this.usersService.findById(b.master);
      result.push({
        _id: b._id,
        id: b._id,
        client: b.client,
        master: b.master,
        date: b.date,
        time: b.time,
        status: b.status,
        notes: b.notes,
        createdAt: (b as any).createdAt,
        masterUser: masterUser ? {
          id: masterUser._id,
          firstName: masterUser.firstName,
          lastName: masterUser.lastName,
          fullName: masterUser.fullName,
          phone: masterUser.phone,
          avatar: masterUser.avatar,
        } : null,
      });
    }
    return result;
  }

  async findByMaster(master: string): Promise<any[]> {
    const bookings = await this.bookingModel.find({ master }).sort({ createdAt: -1 }).exec();
    const result = [];
    for (const b of bookings) {
      const clientUser = await this.usersService.findById(b.client);
      result.push({
        _id: b._id,
        id: b._id,
        client: b.client,
        master: b.master,
        date: b.date,
        time: b.time,
        status: b.status,
        notes: b.notes,
        createdAt: (b as any).createdAt,
        clientUser: clientUser ? {
          id: clientUser._id,
          firstName: clientUser.firstName,
          lastName: clientUser.lastName,
          fullName: clientUser.fullName,
          phone: clientUser.phone,
          avatar: clientUser.avatar,
        } : null,
      });
    }
    return result;
  }

  async updateStatus(id: string, status: string): Promise<BookingDocument> {
    const updated = await this.bookingModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
    if (!updated) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    if (status === 'completed') {
      const master = await this.usersService.findById(updated.master);
      if (master) {
        await this.usersService.update(updated.master, {
          completedJobs: (master.completedJobs || 0) + 1
        });
      }
    }

    // Trigger Telegram notification for status updates
    try {
      const clientUser = await this.usersService.findById(updated.client);
      const masterUser = await this.usersService.findById(updated.master);
      if (clientUser && masterUser && (status === 'accepted' || status === 'rejected' || status === 'completed')) {
        await this.telegramService.sendBookingStatusNotification({
          clientName: clientUser.fullName,
          masterName: masterUser.fullName,
          date: updated.date,
          time: updated.time,
          status: status as any,
        });
      }
    } catch (err) {
      this.logger.error('Failed to send Telegram status notification:', err);
    }

    return updated;
  }
}

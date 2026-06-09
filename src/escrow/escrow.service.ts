import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EscrowTransaction, EscrowDocument } from './schemas/escrow.schema';
import { Message, MessageDocument } from '../chat/schemas/message.schema';

@Injectable()
export class EscrowService {
  private readonly PLATFORM_FEE_PERCENTAGE = 0.05; // 5% fee

  constructor(
    @InjectModel(EscrowTransaction.name) private escrowModel: Model<EscrowDocument>,
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>
  ) {}

  async createPayment(clientId: string, invoiceId: string) {
    const invoice = await this.messageModel.findById(invoiceId);
    
    if (!invoice) throw new NotFoundException('Invoice not found');
    if (invoice.type !== 'invoice') throw new BadRequestException('Message is not an invoice');
    if (invoice.invoiceStatus === 'paid') throw new BadRequestException('Invoice is already paid');
    if (invoice.receiverId !== clientId && invoice.senderId !== clientId) throw new BadRequestException('Unauthorized');

    // Calculate amounts
    const amount = invoice.invoiceAmount;
    const platformFee = amount * this.PLATFORM_FEE_PERCENTAGE;
    const masterEarnings = amount - platformFee;

    // Create escrow transaction
    const transaction = new this.escrowModel({
      clientId,
      masterId: invoice.senderId === clientId ? invoice.receiverId : invoice.senderId,
      invoiceId,
      totalAmount: amount,
      platformFee,
      masterEarnings,
      status: 'held'
    });

    await transaction.save();

    // Mark invoice as paid
    invoice.invoiceStatus = 'paid';
    await invoice.save();

    return transaction;
  }

  async releaseFunds(transactionId: string) {
    const transaction = await this.escrowModel.findById(transactionId);
    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.status !== 'held') throw new BadRequestException('Funds are not currently held');

    transaction.status = 'released';
    // Here we would integrate with Stripe Connect or external payment gateway to release real funds
    await transaction.save();

    return transaction;
  }

  async refundFunds(transactionId: string) {
    const transaction = await this.escrowModel.findById(transactionId);
    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.status !== 'held') throw new BadRequestException('Funds are not currently held');

    transaction.status = 'refunded';
    // Here we would process real refund
    await transaction.save();

    // Revert invoice status? Optional.
    await this.messageModel.findByIdAndUpdate(transaction.invoiceId, { invoiceStatus: 'unpaid' });

    return transaction;
  }

  async disputeFunds(transactionId: string) {
    const transaction = await this.escrowModel.findById(transactionId);
    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.status !== 'held') throw new BadRequestException('Funds are not currently held');

    transaction.status = 'disputed';
    await transaction.save();

    return transaction;
  }

  async getAdminStats() {
    const stats = await this.escrowModel.aggregate([
      {
        $group: {
          _id: null,
          totalHeld: { $sum: { $cond: [{ $eq: ['$status', 'held'] }, '$totalAmount', 0] } },
          totalReleased: { $sum: { $cond: [{ $eq: ['$status', 'released'] }, '$totalAmount', 0] } },
          totalFeesEarned: { $sum: { $cond: [{ $eq: ['$status', 'released'] }, '$platformFee', 0] } },
          disputedCount: { $sum: { $cond: [{ $eq: ['$status', 'disputed'] }, 1, 0] } },
        }
      }
    ]);

    const transactions = await this.escrowModel.find()
      .populate('clientId', 'fullName avatar phone')
      .populate('masterId', 'fullName avatar phone')
      .sort({ createdAt: -1 })
      .exec();

    return {
      stats: stats[0] || { totalHeld: 0, totalReleased: 0, totalFeesEarned: 0, disputedCount: 0 },
      transactions
    };
  }

  async getMasterWallet(masterId: string) {
    const held = await this.escrowModel.aggregate([
      { $match: { masterId, status: 'held' } },
      { $group: { _id: null, total: { $sum: '$masterEarnings' } } }
    ]);

    const released = await this.escrowModel.aggregate([
      { $match: { masterId, status: 'released' } },
      { $group: { _id: null, total: { $sum: '$masterEarnings' } } }
    ]);

    const transactions = await this.escrowModel.find({ masterId })
      .populate('clientId', 'fullName avatar')
      .sort({ createdAt: -1 })
      .exec();

    return {
      balanceHeld: held[0]?.total || 0,
      balanceAvailable: released[0]?.total || 0,
      transactions
    };
  }
}

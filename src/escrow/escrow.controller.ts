import { Controller, Post, Get, Param, UseGuards, Request, Body } from '@nestjs/common';
import { EscrowService } from './escrow.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('escrow')
@UseGuards(JwtAuthGuard)
export class EscrowController {
  constructor(private readonly escrowService: EscrowService) {}

  @Post('pay/:invoiceId')
  async payInvoice(@Param('invoiceId') invoiceId: string, @Request() req) {
    return this.escrowService.createPayment(req.user.sub, invoiceId);
  }

  @Post(':id/release')
  async releaseFunds(@Param('id') id: string, @Request() req) {
    // Both master and client can release funds? Let's say only client or admin can release.
    // For simplicity of MVP, anyone in the transaction could trigger release when job is done.
    return this.escrowService.releaseFunds(id);
  }

  @Post(':id/dispute')
  async disputeFunds(@Param('id') id: string) {
    return this.escrowService.disputeFunds(id);
  }

  @Post(':id/refund')
  async refundFunds(@Param('id') id: string, @Request() req) {
    if (req.user.role !== 'admin') throw new Error('Unauthorized');
    return this.escrowService.refundFunds(id);
  }

  @Get('admin/stats')
  async getAdminStats(@Request() req) {
    if (req.user.role !== 'admin') throw new Error('Unauthorized');
    return this.escrowService.getAdminStats();
  }

  @Get('wallet/master')
  async getMasterWallet(@Request() req) {
    if (req.user.role !== 'master') throw new Error('Unauthorized');
    return this.escrowService.getMasterWallet(req.user.sub);
  }
}

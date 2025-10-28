import bcrypt from 'bcryptjs';
import prisma from '../config/prisma-client';

export class PinService {
  private static hashPin(pin: string): string {
    return bcrypt.hashSync(pin, 12);
  }

  private static verifyPin(pin: string, hash: string): boolean {
    return bcrypt.compareSync(pin, hash);
  }

  static async setTransactionPin(userId: string, pin: string): Promise<void> {
    const hashedPin = this.hashPin(pin);
    
    await prisma.user.update({
      where: { id: userId },
      data: { transactionPin: hashedPin }
    });
  }

  static async verifyTransactionPin(userId: string, pin: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { transactionPin: true }
    });

    if (!user?.transactionPin) {
      return false;
    }

    return this.verifyPin(pin, user.transactionPin);
  }

  static async changeTransactionPin(userId: string, currentPin: string, newPin: string): Promise<void> {
    const isValidCurrentPin = await this.verifyTransactionPin(userId, currentPin);
    
    if (!isValidCurrentPin) {
      throw new Error('Current PIN is incorrect');
    }

    await this.setTransactionPin(userId, newPin);
  }

  static async hasTransactionPin(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { transactionPin: true }
    });

    return !!user?.transactionPin;
  }
}
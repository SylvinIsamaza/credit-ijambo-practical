import { TransactionType } from "@prisma/client";
import {
  TransactionResponseDto,
  
} from "../dtos/customer.dto";
import prisma from "../config/prisma-client";
import { RefIdGenerator } from "../utils/refId";

export class SavingsService {


 


  static async getTransactionHistory(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ transactions: TransactionResponseDto[]; total: number; pages: number }> {
    const account = await prisma.account.findFirst({
      where: { userId, isActive: true }
    });

    if (!account) {
      return { transactions: [], total: 0, pages: 0 };
    }

    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where: { accountId: account.id },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit
      }),
      prisma.transaction.count({
        where: { accountId: account.id }
      })
    ]);

    const pages = Math.ceil(total / limit);

    return {
      transactions: transactions.map((t) => ({
        id: t.id,
        refId: t.refId,
        type: t.type,
        amount: t.amount.toString(),
        createdAt: t.createdAt,
      })),
      total,
      pages
    };
  }

  static async reverseTransaction(
    transactionId: string,
    adminUserId: string,
    reason: string
  ): Promise<TransactionResponseDto> {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { account: true }
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.status === 'REVERSED') {
      throw new Error('Transaction already reversed');
    }

    const result = await prisma.$transaction(async (tx) => {
      
      await tx.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'REVERSED',
          reversedBy: adminUserId,
          reversedAt: new Date(),
          reversedReason: reason
        }
      });

      
      const reversalType = transaction.type === 'DEPOSIT' ? 'WITHDRAWAL' : 'DEPOSIT';
      const balanceChange = transaction.type === 'DEPOSIT' ? 'decrement' : 'increment';

      await tx.account.update({
        where: { id: transaction.accountId },
        data: {
          balance: {
            [balanceChange]: transaction.amount
          }
        }
      });

      const reversalTransaction = await tx.transaction.create({
        data: {
          refId: RefIdGenerator.generateTransactionRefId(),
          accountId: transaction.accountId,
          type: 'REVERSAL',
          amount: transaction.amount,
          reversedReason: reason,
          status: 'COMPLETED'
        }
      });

      return reversalTransaction;
    });

    return {
      id: result.id,
      refId: result.refId,
      type: result.type,
      amount: result.amount.toString(),
      createdAt: result.createdAt,
    };
  }



  static async cancelTransaction(
    transactionId: string,
    userId: string
  ): Promise<void> {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { account: true }
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.account.userId !== userId) {
      throw new Error('Unauthorized');
    }

    if (transaction.status !== 'PENDING') {
      throw new Error('Transaction is not pending');
    }

    await prisma.transaction.update({
      where: { id: transactionId },
      data: { status: 'CANCELLED' }
    });
  }
}
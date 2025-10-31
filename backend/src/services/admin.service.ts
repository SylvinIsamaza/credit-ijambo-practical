import bcrypt from 'bcryptjs';
import prisma from '../config/prisma-client';
import { AccountUtils } from '../utils/account'
export class AdminService {
  static async createDefaultAdmin() {
    try {
      
      const existingAdmin = await prisma.user.findFirst({
        where: {
          role: { in: [ 'ADMIN'] }
        }
      });

      if (existingAdmin) {
        console.log('Admin already exists, skipping creation');
        return;
      }

      const hashedPassword = bcrypt.hashSync('Admin@123', 12);
      const accountNumber = await AccountUtils.generateAccountNumber();

      const admin = await prisma.user.create({
        data: {
          email: 'admin@creditijambo.com',
          password: hashedPassword,
          firstName: 'System',
          lastName: 'Administrator',
          role: 'ADMIN',
          isVerified: true,
          isActive: true,
          
        }
      });

      console.log('Default admin created successfully:', {
        email: admin.email,
        password: 'Admin@123',
        role: admin.role
      });

      return admin;
    } catch (error) {
      console.error('Error creating default admin:', error);
      throw error;
    }
  }

  static async createModerator(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    createdBy: string;
  }) {
    const hashedPassword = bcrypt.hashSync(data.password, 12);
    const accountNumber = await AccountUtils.generateAccountNumber();

    return await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        role: 'ADMIN',
        isVerified: true,
        isActive: true,
        accounts: {
          create: {
            accountNumber,
            accountType: 'SAVINGS',
            balance: 0
          }
        }
      }
    });
  }

  static async createUser(data: {
    email: string;
    firstName: string;
    lastName: string;
    role: 'CLIENT' | 'ADMIN';
    phoneNumber?: string;
    dateOfBirth?: string;
    createdBy: string;
  }) {
    
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = bcrypt.hashSync(tempPassword, 12);
    const accountNumber = await AccountUtils.generateAccountNumber();

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        role: data.role,
        isVerified: data.role === 'ADMIN', 
        isActive: true,
        accounts: {
          create: {
            accountNumber,
            accountType: 'SAVINGS',
            balance: 0
          }
        }
      }
    });

    
    const resetToken = require('crypto').randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); 

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpires: resetExpires
      }
    });

    
    const { queueService } = await import('./queue.service');
    queueService.addJob('email_notification', {
      email: user.email,
      type: data.role === 'ADMIN' ? 'admin_password_setup' : 'customer_password_setup',
      data: { 
        firstName: user.firstName,
        resetToken,
        role: data.role
      }
    });

    return user;
  }

  static async getUsers(filters?: {
    status?: 'active' | 'inactive';
    registrationDateFrom?: Date;
    registrationDateTo?: Date;
    search?: string;
    role?: string;
  }) {
    const where: any = {};

    if (filters?.status) {
      where.isActive = filters.status === 'active';
    }

    if (filters?.registrationDateFrom || filters?.registrationDateTo) {
      where.createdAt = {};
      if (filters.registrationDateFrom) {
        where.createdAt.gte = filters.registrationDateFrom;
      }
      if (filters.registrationDateTo) {
        where.createdAt.lte = filters.registrationDateTo;
      }
    }

    if (filters?.search) {
      where.OR = [
        { firstName: { contains: filters.search, mode: 'insensitive' } },
        { lastName: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
        { phoneNumber: { contains: filters.search, mode: 'insensitive' } },
        { accounts: { some: { accountNumber: { contains: filters.search, mode: 'insensitive' } } } },
        {
          AND: [
            { firstName: { contains: filters.search.split(' ')[0], mode: 'insensitive' } },
            { lastName: { contains: filters.search.split(' ')[1] || '', mode: 'insensitive' } }
          ]
        }
      ];
    }

    if (filters?.role) {
      where.role = filters.role;
    }

    return await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        role: true,
        isActive: true,
        isVerified: true,
        deletedAt: true,
        createdAt: true,
        accounts: {
          select: {
            accountNumber: true,
            balance: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getTransactions(filters?: {
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
    search?: string;
  }) {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) {
        where.createdAt.gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        where.createdAt.lte = filters.dateTo;
      }
    }

    if (filters?.search) {
      where.OR = [
        { refId: { contains: filters.search, mode: 'insensitive' } },
        { id: { contains: filters.search, mode: 'insensitive' } },
        { account: {
          OR: [
            { accountNumber: { contains: filters.search, mode: 'insensitive' } },
            { user: {
              OR: [
                { firstName: { contains: filters.search, mode: 'insensitive' } },
                { lastName: { contains: filters.search, mode: 'insensitive' } },
                { email: { contains: filters.search, mode: 'insensitive' } }
              ]
            }}
          ]
        }},
        ...(isNaN(Number(filters.search)) ? [] : [{ amount: { equals: Number(filters.search) } }])
      ];
    }

    return await prisma.transaction.findMany({
      where,
      include: {
        account: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async reverseTransaction(
    transactionId: string, 
    moderatorId: string, 
    reason: string,
    ipAddress: string,
    userAgent?: string
  ) {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { account: { include: { user: true } } }
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.status === 'REVERSED') {
      throw new Error('Transaction already reversed');
    }

    
    const updatedTransaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        status: 'REVERSED',
        reversedBy: moderatorId,
        reversedAt: new Date(),
        reversedReason: reason
      }
    });

    
    if (transaction.type === 'DEPOSIT') {
      await prisma.account.update({
        where: { id: transaction.accountId },
        data: {
          balance: {
            decrement: transaction.amount
          }
        }
      });
    } else if (transaction.type === 'WITHDRAWAL') {
      await prisma.account.update({
        where: { id: transaction.accountId },
        data: {
          balance: {
            increment: transaction.amount
          }
        }
      });
    }

    
    const { NotificationService } = await import('./notification.service');
    await NotificationService.sendTransactionReversalNotification(
      transaction.account.userId,
      {
        transactionId,
        originalType: transaction.type,
        amount: Number(transaction.amount),
        reason
      }
    );

    
    const { AuditService } = await import('./audit.service');
    await AuditService.log({
      userId: moderatorId,
      action: 'TRANSACTION_REVERSED',
      resource: 'TRANSACTION',
      details: {
        transactionId,
        originalAmount: transaction.amount,
        reason,
        originalType: transaction.type
      },
      ipAddress,
      userAgent
    });

    return updatedTransaction;
  }

  static async getAuditLogs(filters?: {
    actionType?: string;
    userId?: string;
    dateFrom?: Date;
    dateTo?: Date;
    search?: string;
  }) {
    const where: any = {};

    if (filters?.actionType) {
      where.action = filters.actionType;
    }

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    if (filters?.dateFrom || filters?.dateTo) {
      where.timestamp = {};
      if (filters.dateFrom) {
        where.timestamp.gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        where.timestamp.lte = filters.dateTo;
      }
    }

    if (filters?.search) {
      where.OR = [
        { action: { contains: filters.search, mode: 'insensitive' } },
        { resource: { contains: filters.search, mode: 'insensitive' } },
        { ipAddress: { contains: filters.search, mode: 'insensitive' } },
        { user: {
          OR: [
            { firstName: { contains: filters.search, mode: 'insensitive' } },
            { lastName: { contains: filters.search, mode: 'insensitive' } },
            { email: { contains: filters.search, mode: 'insensitive' } }
          ]
        }}
      ];
    }

    return await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: { timestamp: 'desc' }
    });
  }

  static async verifyDeviceById(deviceId: string) {
    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      include: { user: true }
    });

    if (!device) {
      throw new Error('Device not found');
    }

    const updatedDevice = await prisma.device.update({
      where: { id: deviceId },
      data: { isVerified: true }
    });

    
    const { NotificationService } = await import('./notification.service');
    await NotificationService.sendDeviceVerificationNotification(
      device.userId,
      {
        deviceId: device.id,
        deviceName: device.deviceName || 'Unknown Device'
      }
    );

    return updatedDevice;
  }

  static async getUserById(userId: string) {
    return await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        dateOfBirth: true,
        profileImage: true,
        role: true,
        isActive: true,
        isVerified: true,
        deletedAt: true,
        deactivatedBy: true,
        deactivatedReason: true,
        deactivatedAt: true,
        createdAt: true,
        updatedAt: true,
        accounts: {
          select: {
            id: true,
            accountNumber: true,
            balance: true,
            accountType: true
          }
        }
      }
    });
  }

  static async updateUser(
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
      dateOfBirth?: Date;
      role?: string;
    },
    adminId: string,
    ipAddress: string,
    userAgent?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...data,
        updatedAt: new Date()
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        dateOfBirth: true,
        role: true,
        isActive: true,
        isVerified: true
      }
    });

    
    const { AuditService } = await import('./audit.service');
    await AuditService.log({
      userId: adminId,
      action: 'USER_UPDATED',
      resource: 'USER',
      details: {
        targetUserId: userId,
        updatedFields: Object.keys(data),
        changes: data
      },
      ipAddress,
      userAgent
    });

    return updatedUser;
  }

  static async activateUser(
    userId: string,
    adminId: string,
    ipAddress: string,
    userAgent?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    if (user.isActive) {
      throw new Error('User is already active');
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { 
        isActive: true,
        deactivatedBy: null,
        deactivatedReason: null,
        deactivatedAt: null
      }
    });

    
    const { AuditService } = await import('./audit.service');
    await AuditService.log({
      userId: adminId,
      action: 'USER_ACTIVATED',
      resource: 'USER',
      details: { targetUserId: userId },
      ipAddress,
      userAgent
    });

    
    const { NotificationService } = await import('./notification.service');
    await NotificationService.sendAccountActivationNotification(userId);

    return updatedUser;
  }

  static async deactivateUser(
    userId: string,
    reason: string,
    adminId: string,
    ipAddress: string,
    userAgent?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.isActive) {
      throw new Error('User is already deactivated');
    }

    
    if (user.role === 'ADMIN') {
      throw new Error('Cannot deactivate super admin');
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { 
        isActive: false,
        deactivatedBy: adminId,
        deactivatedReason: reason,
        deactivatedAt: new Date()
      }
    });

    
    await prisma.session.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false }
    });

    
    const { AuditService } = await import('./audit.service');
    await AuditService.log({
      userId: adminId,
      action: 'USER_DEACTIVATED',
      resource: 'USER',
      details: { 
        targetUserId: userId,
        reason
      },
      ipAddress,
      userAgent
    });

    
    const { NotificationService } = await import('./notification.service');
    await NotificationService.sendAccountDeactivationNotification(userId, reason);

    return updatedUser;
  }

  static async deleteUser(
    userId: string,
    reason: string,
    adminId: string,
    ipAddress: string,
    userAgent?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    
    if (user.role === 'ADMIN') {
      throw new Error('Cannot delete super admin');
    }

    
    const deletedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: new Date(),
        isActive: false,
        email: `deleted_${Date.now()}_${user.email}` 
      }
    });

    
    await prisma.session.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false }
    });

    
    const { AuditService } = await import('./audit.service');
    await AuditService.log({
      userId: adminId,
      action: 'USER_DELETED',
      resource: 'USER',
      details: { 
        targetUserId: userId,
        reason,
        originalEmail: user.email
      },
      ipAddress,
      userAgent
    });

    return deletedUser;
  }

  static async restoreUser(
    userId: string,
    adminId: string,
    ipAddress: string,
    userAgent?: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.deletedAt) {
      throw new Error('User is not deleted');
    }

    
    let originalEmail = user.email;
    if (user.email.startsWith('deleted_')) {
      const emailMatch = user.email.match(/deleted_\d+_(.+)/);
      if (emailMatch) {
        originalEmail = emailMatch[1];
      }
    }

    const restoredUser = await prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: null,
        isActive: true,
        email: originalEmail
      }
    });

    
    const { AuditService } = await import('./audit.service');
    await AuditService.log({
      userId: adminId,
      action: 'USER_RESTORED',
      resource: 'USER',
      details: { targetUserId: userId },
      ipAddress,
      userAgent
    });

    return restoredUser;
  }

  static async getDashboardStats() {
    const [totalUsers, activeUsers, totalBalance, totalTransactions, recentTransactions] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { isActive: true, deletedAt: null } }),
      prisma.account.aggregate({ _sum: { balance: true } }),
      prisma.transaction.count(),
      prisma.transaction.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          account: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true
                }
              }
            }
          }
        }
      })
    ]);

    return {
      totalUsers,
      activeUsers,
      totalBalance: Number(totalBalance._sum.balance || 0),
      totalTransactions,
      recentTransactions
    };
  }

  static async getContacts(filters?: {
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
    search?: string;
  }) {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) {
        where.createdAt.gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        where.createdAt.lte = filters.dateTo;
      }
    }

    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { message: { contains: filters.search, mode: 'insensitive' } },
        { user: { 
          OR: [
            { firstName: { contains: filters.search, mode: 'insensitive' } },
            { lastName: { contains: filters.search, mode: 'insensitive' } },
            { email: { contains: filters.search, mode: 'insensitive' } },
            { phoneNumber: { contains: filters.search, mode: 'insensitive' } }
          ]
        }},
        { transaction: {
          OR: [
            { refId: { contains: filters.search, mode: 'insensitive' } },
            { id: { contains: filters.search, mode: 'insensitive' } }
          ]
        }},
        { replies: {
          some: {
            message: { contains: filters.search, mode: 'insensitive' }
          }
        }}
      ];
    }

    return await prisma.contact.findMany({
      where,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true
          }
        },
        transaction: {
          select: {
            id: true,
            refId: true,
            type: true,
            amount: true,
            status: true,
            createdAt: true
          }
        },
        replies: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                role: true
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async updateContactStatus(contactId: string, status: string, reply?: string, adminId?: string) {
    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: { user: true }
    });

    if (!contact) {
      throw new Error('Contact not found');
    }

    
    const updatedContact = await prisma.contact.update({
      where: { id: contactId },
      data: { status }
    });

    
    if (reply && adminId) {
      await prisma.contactReply.create({
        data: {
          contactId,
          userId: adminId,
          message: reply
        }
      });

      
      const { NotificationService } = await import('./notification.service');
      await NotificationService.createNotification({
        userId: contact.userId,
        title: 'Support Reply',
        message: `We've replied to your support request: "${contact.title}"`,
        type: 'INFO',
        metadata: {
          contactId,
          reply,
          originalMessage: contact.message
        }
      });
    }

    return updatedContact;
  }
}
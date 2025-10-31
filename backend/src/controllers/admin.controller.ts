import { Request, Response } from 'express';
import { AdminService } from '../services/admin.service';
import { AuthRequest } from '../types';
import ServerResponse from '../utils/serverResponse';
import { DeviceService } from '../services/device.service';

export class AdminController {
  static async getDashboard(req: AuthRequest, res: Response) {
    try {
      const stats = await AdminService.getDashboardStats();
      return ServerResponse.success(res, 'Dashboard stats retrieved successfully', stats);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async createModerator(req: AuthRequest, res: Response) {
    try {
      const { email, password, firstName, lastName } = req.body;
      
      const moderator = await AdminService.createModerator({
        email,
        password,
        firstName,
        lastName,
        createdBy: req.user!.id
      });

      return ServerResponse.created(res, 'Moderator created successfully', {
        id: moderator.id,
        email: moderator.email,
        firstName: moderator.firstName,
        lastName: moderator.lastName,
        role: moderator.role
      });
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async createUser(req: AuthRequest, res: Response) {
    try {
      const { email, firstName, lastName, role, phoneNumber, dateOfBirth } = req.body;
      
      const user = await AdminService.createUser({
        email,
        firstName,
        lastName,
        role,
        phoneNumber,
        dateOfBirth,
        createdBy: req.user!.id
      });

      return ServerResponse.created(res, 'User created successfully. Password setup email sent.', {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      });
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async getUsers(req: AuthRequest, res: Response) {
    try {
      const { status, registrationDateFrom, registrationDateTo, search, role } = req.query;
      
      const filters: any = {};
      if (status) filters.status = status as string;
      if (registrationDateFrom) filters.registrationDateFrom = new Date(registrationDateFrom as string);
      if (registrationDateTo) {
        const toDate = new Date(registrationDateTo as string);
        toDate.setHours(23, 59, 59, 999);
        filters.registrationDateTo = toDate;
      }
      if (search) filters.search = search as string;
      if (role) filters.role = role as string;

      const users = await AdminService.getUsers(filters);
      return ServerResponse.success(res, 'Users retrieved successfully', users);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async getTransactions(req: AuthRequest, res: Response) {
    try {
      const { status, dateFrom, dateTo, search } = req.query;
      
      const filters: any = {};
      if (status) filters.status = status as string;
      if (dateFrom) filters.dateFrom = new Date(dateFrom as string);
      if (dateTo) {
        const toDate = new Date(dateTo as string);
        toDate.setHours(23, 59, 59, 999);
        filters.dateTo = toDate;
      }
      if (search) filters.search = search as string;

      const transactions = await AdminService.getTransactions(filters);
      return ServerResponse.success(res, 'Transactions retrieved successfully', transactions);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async reverseTransaction(req: AuthRequest, res: Response) {
    try {
      const { transactionId } = req.params;
      const { reason } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'];

   

      const transaction = await AdminService.reverseTransaction(
        transactionId,
        req.user!.id,
        reason,
        ipAddress,
        userAgent
      );

      return ServerResponse.success(res, 'Transaction reversed successfully', transaction);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async getAuditLogs(req: AuthRequest, res: Response) {
    try {
      const { actionType, userId, dateFrom, dateTo, search } = req.query;
      
      const filters: any = {};
      if (actionType) filters.actionType = actionType as string;
      if (userId) filters.userId = userId as string;
      if (dateFrom) filters.dateFrom = new Date(dateFrom as string);
      if (dateTo) {
        const toDate = new Date(dateTo as string);
        toDate.setHours(23, 59, 59, 999);
        filters.dateTo = toDate;
      }
      if (search) filters.search = search as string;

      const auditLogs = await AdminService.getAuditLogs(filters);
      return ServerResponse.success(res, 'Audit logs retrieved successfully', auditLogs);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }
  static async getDevices(req: AuthRequest, res: Response) {
    try {
      const { isVerified, platform, dateFrom, dateTo, search } = req.query;
      
      const filters: any = {};
      if (isVerified !== undefined) {
        filters.isVerified = isVerified === 'true';
      }
      if (platform) {
        filters.platform = platform as string;
      }
      if (dateFrom) {
        filters.dateFrom = new Date(dateFrom as string);
      }
      if (dateTo) {
        const toDate = new Date(dateTo as string);
        toDate.setHours(23, 59, 59, 999);
        filters.dateTo = toDate;
      }
      if (search) {
        filters.search = search as string;
      }
      
      const devices = await DeviceService.getAllDevices(filters);
      return ServerResponse.success(res, 'Devices retrieved successfully', devices);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async verifyDevice(req: AuthRequest, res: Response) {
    try {
      const { deviceId } = req.params;
      
      const device = await AdminService.verifyDeviceById(deviceId);
      return ServerResponse.success(res, 'Device verified successfully', device);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async getUserById(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      
      const user = await AdminService.getUserById(userId);
      if (!user) {
        return ServerResponse.notFound(res, 'User not found');
      }
      
      return ServerResponse.success(res, 'User retrieved successfully', user);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async updateUser(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const { firstName, lastName, phoneNumber, dateOfBirth, role } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'];

 

      const updateData: any = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (phoneNumber) updateData.phoneNumber = phoneNumber;
      if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
     

      const user = await AdminService.updateUser(
        userId,
        updateData,
        req.user!.id,
        ipAddress,
        userAgent
      );

      return ServerResponse.success(res, 'User updated successfully', user);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async activateUser(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'];

   

      const user = await AdminService.activateUser(
        userId,
        req.user!.id,
        ipAddress,
        userAgent
      );

      return ServerResponse.success(res, 'User activated successfully', user);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async deactivateUser(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const { reason } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'];

    

      if (!reason) {
        return ServerResponse.badRequest(res, 'Reason is required');
      }

      const user = await AdminService.deactivateUser(
        userId,
        reason,
        req.user!.id,
        ipAddress,
        userAgent
      );

      return ServerResponse.success(res, 'User deactivated successfully', user);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async deleteUser(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const { reason } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'];

      if (!reason) {
        return ServerResponse.badRequest(res, 'Reason is required');
      }

      const user = await AdminService.deleteUser(
        userId,
        reason,
        req.user!.id,
        ipAddress,
        userAgent
      );

      return ServerResponse.success(res, 'User deleted successfully', user);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async getContacts(req: AuthRequest, res: Response) {
    try {
      const { status, dateFrom, dateTo, search } = req.query;
      
      const filters: any = {};
      if (status) filters.status = status as string;
      if (dateFrom) filters.dateFrom = new Date(dateFrom as string);
      if (dateTo) {
        const toDate = new Date(dateTo as string);
        toDate.setHours(23, 59, 59, 999);
        filters.dateTo = toDate;
      }
      if (search) filters.search = search as string;

      const contacts = await AdminService.getContacts(filters);
      return ServerResponse.success(res, 'Contacts retrieved successfully', contacts);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async updateContactStatus(req: AuthRequest, res: Response) {
    try {
      const { contactId } = req.params;
      const { status, reply } = req.body;
      
      const contact = await AdminService.updateContactStatus(contactId, status, reply, req.user!.id);
      return ServerResponse.success(res, 'Contact updated successfully', contact);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }

  static async restoreUser(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'];

      

      const user = await AdminService.restoreUser(
        userId,
        req.user!.id,
        ipAddress,
        userAgent
      );

      return ServerResponse.success(res, 'User restored successfully', user);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }
}
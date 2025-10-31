import { Response } from 'express';
import { SavingsService } from '../services/savings.service';

import { AuthRequest } from '../types';
import ServerResponse from '../utils/serverResponse';

export class SavingsController {
 

  static async getTransactionHistory(req: AuthRequest, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const result = await SavingsService.getTransactionHistory(req.user!.id, page, limit);
      return ServerResponse.success(res, 'Transaction history retrieved successfully', result);
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }


  static async cancelTransaction(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      await SavingsService.cancelTransaction(id, userId);
      return ServerResponse.success(res, 'Transaction cancelled successfully');
    } catch (error: any) {
      return ServerResponse.error(res, error.message);
    }
  }
}
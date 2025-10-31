import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import ServerResponse from '../utils/serverResponse';

export const adminMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return ServerResponse.unauthenticated(res, 'Authentication required');
  }

  next();
};
import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router: Router = Router();

router.use(authenticateToken);

router.get('/dashboard', AdminController.getDashboard);
router.post('/moderators', AdminController.createModerator);
router.post('/users', AdminController.createUser);
router.get('/devices', AdminController.getDevices);
router.get('/users', AdminController.getUsers);
router.get('/users/:userId', AdminController.getUserById);
router.put('/users/:userId', AdminController.updateUser);
router.post('/users/:userId/activate', AdminController.activateUser);
router.post('/users/:userId/deactivate', AdminController.deactivateUser);
router.delete('/users/:userId', AdminController.deleteUser);
router.post('/users/:userId/restore', AdminController.restoreUser);
router.get('/transactions', AdminController.getTransactions);
router.post('/transactions/:transactionId/reverse', AdminController.reverseTransaction);
router.get('/audit-logs', AdminController.getAuditLogs);
router.post('/devices/:deviceId/verify', AdminController.verifyDevice);
router.get('/contacts', AdminController.getContacts);
router.patch('/contacts/:contactId', AdminController.updateContactStatus);

export default router;
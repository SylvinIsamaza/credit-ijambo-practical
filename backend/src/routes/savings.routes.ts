import { Router } from "express";
import { SavingsController } from "../controllers/savings.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import { validationMiddleware } from "../middleware/validation.middleware";
import { auditMiddleware } from "../middleware/audit.middleware";


const router: Router = Router();
router.use(authenticateToken);
router.post(
  "/transactions/:id/cancel",
  SavingsController.cancelTransaction
  /* #swagger.tags = ['Savings']
   #swagger.summary = 'Cancel pending transaction'
   #swagger.description = 'Cancel a pending transaction before it expires. Only works for transactions in PENDING status.'
    }] */
);


router.get(
  "/transactions",
  auditMiddleware("VIEW_TRANSACTIONS", "SAVINGS"),
  SavingsController.getTransactionHistory
  /* #swagger.tags = ['Savings']
   #swagger.summary = 'Get transaction history with pagination'
   #swagger.description = 'Retrieve paginated list of all transactions (deposits, withdrawals, reversals) for the customer account.'
   #swagger.parameters['page'] = { in: 'query', type: 'integer', description: 'Page number (default: 1)' }
   #swagger.parameters['limit'] = { in: 'query', type: 'integer', description: 'Items per page (default: 10, max: 100)' }
    }] */
);

export default router;

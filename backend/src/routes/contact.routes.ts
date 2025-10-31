import { Router } from "express";
import { ContactController } from "../controllers/contact.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const router: Router = Router();

router.use(authenticateToken);




router.get(
  "/all",
  ContactController.getAllContacts
  /* #swagger.tags = ['Contact']
   #swagger.summary = '🔒 Get all contacts (Admin)'
   #swagger.description = 'Retrieve paginated list of all customer contact messages with search functionality. Admin access required.'
   #swagger.parameters['page'] = { in: 'query', type: 'integer', description: 'Page number (default: 1)' }
   #swagger.parameters['limit'] = { in: 'query', type: 'integer', description: 'Items per page (default: 10, max: 100)' }
   #swagger.parameters['status'] = { in: 'query', type: 'string', description: 'Filter by status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)' }
   #swagger.parameters['search'] = { in: 'query', type: 'string', description: 'Search by title, message, or user name' } */
);

router.patch(
  "/:id/status",
  ContactController.updateContactStatus
  /* #swagger.tags = ['Contact']
   #swagger.summary = 'Update contact status (Admin)'
   #swagger.description = 'Update the status of a customer contact message (OPEN, IN_PROGRESS, RESOLVED, CLOSED). Admin access required.'
    }] */
);

router.post(
  "/:id/reply",
  ContactController.replyToContact
  /* #swagger.tags = ['Contact']
   #swagger.summary = 'Reply to contact message (Admin)'
   #swagger.description = 'Add a reply to a customer contact message. Admin access required.'
    }] */
);

router.get(
  "/:id/replies",
  ContactController.getContactReplies
  /* #swagger.tags = ['Contact']
   #swagger.summary = 'Get contact replies'
   #swagger.description = 'Retrieve all replies for a specific contact message.'
    }] */
);

export default router;

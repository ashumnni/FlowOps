import { Router } from 'express';
import { SearchController } from '../controllers/search.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';

export const searchRouter = Router();

searchRouter.use(authenticate, requireTenant);

searchRouter.get('/', SearchController.globalSearch);

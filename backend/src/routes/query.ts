// backend/src/routes/query.ts
import { Router } from 'express';
import queryController from '../controllers/queryController';

const router = Router();

router.post('/execute', (req, res) => queryController.executeQuery(req, res));
router.get('/customers', (req, res) => queryController.getCustomers(req, res));

export default router;
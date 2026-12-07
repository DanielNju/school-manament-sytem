import { Router } from 'express';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { requirePermission } from '../../middleware/permissions';

const router = Router();

router.post('/login', (req, res) => {
  const { identifier, password } = req.body as { identifier: string; password: string };

  if (!identifier || !password) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Identifier and password required' } });
  }

  return res.json({
    data: {
      access_token: 'dev-token',
      user: { id: '1', name: 'Demo User', roles: ['student'] },
    },
  });
});

router.get('/me', authenticate, (req: AuthRequest, res) => {
  res.json({ data: { user: req.user } });
});

export default router;

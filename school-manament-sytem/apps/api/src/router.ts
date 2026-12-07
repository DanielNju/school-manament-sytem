import { Router } from 'express';
import { authenticate } from './middleware/authenticate';
import { authRouter } from './modules/auth/auth.routes';
import { loadPrincipal as defaultLoader } from './modules/auth/principal';
import { healthRouter } from './modules/health/health.routes';
import { meRouter } from './modules/me/me.routes';
import { studentsRouter } from './modules/students/students.routes';
import type { PrincipalLoader } from './types';

export interface RouterDeps {
  loadPrincipal?: PrincipalLoader; // injectable for tests
}

export function createRouter({ loadPrincipal = defaultLoader }: RouterDeps = {}) {
  const router = Router();
  const authed = authenticate(loadPrincipal);

  // public
  router.use('/health', healthRouter);
  router.use('/auth', authRouter);

  // authenticated
  router.use('/me', authed, meRouter);
  router.use('/students', authed, studentsRouter);
  // TODO: mount each new module here as it is built (see docs/BUILD-GUIDE.md "Add a module")

  return router;
}

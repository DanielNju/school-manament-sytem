import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import { loadPrincipal as defaultLoader } from '../auth/principal';
import * as service from './audit-logs.service';
import { auditLogsQuerySchema, idParam } from '@hsms/shared';

export const auditLogsRouter = Router();

const authed = authenticate(defaultLoader);

auditLogsRouter.get(
  '/',
  authed,
  requirePermission('audit_logs.view'),
  validate(auditLogsQuerySchema),
  async (req, res, next) => {
    try {
      const { page, page_size, user_id, action, resource, date_from, date_to, sort } = req.query as {
        page: string;
        page_size: string;
        user_id?: string;
        action?: string;
        resource?: string;
        date_from?: string;
        date_to?: string;
        sort?: string;
      };
      const result = await service.listAuditLogs({
        page: parseInt(page, 10),
        pageSize: parseInt(page_size, 10),
        userId: user_id,
        action,
        resource,
        dateFrom: date_from,
        dateTo: date_to,
        sort,
      });
      res.json({ data: result.data, meta: { request_id: req.requestId, total: result.total, page: parseInt(page, 10), page_size: parseInt(page_size, 10) } });
    } catch (e) {
      next(e);
    }
  },
);

auditLogsRouter.get(
  '/:id',
  authed,
  requirePermission('audit_logs.view'),
  validate(idParam),
  async (req, res, next) => {
    try {
      const log = await service.getAuditLogById(req.params.id!);
      if (!log) {
        return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Audit log not found' }, meta: { request_id: req.requestId } });
      }
      res.json({ data: log, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);
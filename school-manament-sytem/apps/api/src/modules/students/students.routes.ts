import { Router } from 'express';
import { listQuery } from '@hsms/shared';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';

export const studentsRouter = Router();

/**
 * REFERENCE IMPLEMENTATION of the pattern every module follows:
 *   authenticate (router level) → requirePermission → validate → service (applies scope IN SQL) → envelope
 *
 * The service must turn req.scopes into a SQL filter, e.g.
 *   ASSIGNED_CLASSES → join class_subjects/classes where teacher_id = principal.staffId
 *   OWN_CHILDREN     → join student_guardians where guardian user_id = principal.userId
 *   SELF             → students.user_id = principal.userId
 *   SCHOOL / ACADEMIC → no extra filter
 * Never fetch everything and filter in application code.
 */
studentsRouter.get(
  '/',
  requirePermission('students.view'),
  validate(listQuery, 'query'),
  (req, res) => {
    const q = req.query as unknown as { page: number; page_size: number };
    res.json({
      data: [], // TODO Sprint S3: students.service.list(principal, req.scopes, query)
      meta: { page: q.page, page_size: q.page_size, total: 0, total_pages: 0, scopes: req.scopes },
    });
  },
);

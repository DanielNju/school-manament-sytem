export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'BUSINESS_RULE'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR'
  | 'INVALID_CURRENT_PASSWORD'
  | 'INVALID_TOKEN'
  | 'INVALID_CODE'
  | 'INVALID_INPUT'
  | 'INVALID_CREDENTIALS'
  | 'TWO_FACTOR_ENABLED';

/** Error envelope per docs/API-SPECIFICATION.md §1 */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}

export const unauthenticated = (msg = 'Authentication required') =>
  new AppError(401, 'UNAUTHENTICATED', msg);
export const forbidden = (msg = 'You do not have permission to do this') =>
  new AppError(403, 'FORBIDDEN', msg);
export const notFound = (msg = 'Not found') => new AppError(404, 'NOT_FOUND', msg);

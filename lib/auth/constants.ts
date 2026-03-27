/** bcrypt cost factor (balance CPU cost vs brute-force resistance). */
export const BCRYPT_ROUNDS = 12;

/** Failed login attempts before temporary lockout. */
export const MAX_FAILED_LOGIN_ATTEMPTS = 5;

/** Lockout duration after too many failures (ms). */
export const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

/** Password reset token TTL (ms). */
export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

/** In-memory rate limit: max requests per window (auth-sensitive endpoints). */
export const RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const RATE_LIMIT_MAX_PER_WINDOW = 30;

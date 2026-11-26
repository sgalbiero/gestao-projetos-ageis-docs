import type { Identity } from '@gestao/shared';

declare module 'express-session' {
  interface SessionData {
    csrfToken?: string;
    identity?: Identity;
    absoluteExpiresAt?: string;
  }
}

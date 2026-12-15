// Vercel serves api/auth/[...all].js only for one-segment paths (e.g. /api/auth/get-session),
// so the two-segment Better Auth endpoints the site calls get their own file with the same handler.
export { default } from '../[...all].js';

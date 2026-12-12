import { toNodeHandler } from 'better-auth/node';
import { auth } from '../_auth.js';

// Better Auth endpoints: /api/auth/sign-up/email, /api/auth/sign-in/email, /api/auth/sign-out, /api/auth/get-session ...
export default toNodeHandler(auth);

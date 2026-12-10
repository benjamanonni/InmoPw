import type { Request } from 'express';
import type { AuthIdentity } from './user.js';

export interface AuthRequest extends Request {
    //? significa que puede estar ausente debido que antes de iniciar sesion req.user es undefined 
    user?: AuthIdentity;
}
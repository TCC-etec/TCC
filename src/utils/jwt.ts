import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function generateToken(payload : any){
    const secret = env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not configured');
    }

    return jwt.sign(payload, secret, {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn']
    });
}
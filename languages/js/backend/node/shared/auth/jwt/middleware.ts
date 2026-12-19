import type { Request, Response, NextFunction } from 'express';

import jwt from 'jsonwebtoken';

import { getJWTSecret } from './secret';

export function authenticateToken(req: Request, res: Response, next: NextFunction) {
	const JWT_SECRET = getJWTSecret();

	const authHeader = req.headers.authorization;

	if (!authHeader) {
		return res.status(401).json({
			success: false,
			metadata: {
				operation: 'middleware',
				type: 'MISSING_HEADER',
				message: 'Missing Authorization header'
			}
		});
	}

	const match = authHeader.match(/^Bearer\s+(\S+)$/);

	if (!match) {
		return res.status(401).json({
			success: false,
			metadata: {
				operation: 'middleware',
				type: 'INVALID_HEADER',
				message: 'Invalid Authorization header'
			}
		});
	}

	const token = match[1];

	try {
		const payload = jwt.verify(token, JWT_SECRET);

		if (typeof payload === 'string' || typeof payload.userId !== 'number') {
			return res.status(401).json({
				success: false,
				metadata: {
					operation: 'middleware',
					type: 'INVALID_PAYLOAD',
					message: 'Invalid token payload'
				}
			});
		}

		req.userId = payload.userId;

		next();
	} catch {
		return res.status(401).json({
			success: false,
			metadata: {
				operation: 'middleware',
				type: 'INVALID_TOKEN',
				message: 'Invalid or expired token'
			}
		});
	}
}

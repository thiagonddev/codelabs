import type { DatabaseSync } from 'node:sqlite';

import type Bcrypt from 'bcrypt';
import type JWT from 'jsonwebtoken';

import type {
	AuthUserSchema,
	AuthRegisterUserValidation,
	AuthLoginUserValidation
} from '../../../../../../../../shared/auth/types';

const bcrypt = require('bcrypt') as typeof Bcrypt;
const jwt = require('jsonwebtoken') as typeof JWT;

const createAuthUserRepository = require('./repository.cjs');

function createAuthUserServices(db: DatabaseSync, schema: AuthUserSchema) {
	const { createUser, findUser } = createAuthUserRepository(db, schema);

	const { getJWTSecret } = require('../../../../../../../../shared/auth/jwt/secret.ts');

	const JWT_SECRET = getJWTSecret();

	async function register({ username, email, password }: AuthRegisterUserValidation) {
		const existingUser = findUser('registration', { username, email });

		if (existingUser) {
			return {
				error: true,
				metadata: {
					operation: 'registration',
					type: 'DUPLICATE_USER',
					message: 'User already exists'
				}
			};
		}

		const hashedPassword = await bcrypt.hash(password, 12);

		createUser({
			username,
			email,
			password: hashedPassword
		});

		return {
			error: false,
			data: {
				username,
				email
			}
		};
	}

	async function login({ username, password }: AuthLoginUserValidation) {
		const user = findUser('authentication', { username });

		if (!user) {
			return {
				error: true,
				metadata: {
					operation: 'login',
					type: 'INVALID_CREDENTIALS',
					message: 'Invalid username and/or password'
				}
			};
		}

		const passwordMatches = await bcrypt.compare(password, user.password);

		if (!passwordMatches) {
			return {
				error: true,
				metadata: {
					operation: 'login',
					type: 'INVALID_CREDENTIALS',
					message: 'Invalid username and/or password'
				}
			};
		}

		const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });

		return { error: false, token };
	}

	function dashboard(userId: number | undefined) {
		if (userId === undefined) {
			return {
				error: true,
				metadata: {
					operation: 'dashboard',
					type: 'UNAUTHORIZED',
					message: 'Unauthorized'
				}
			};
		}

		const userData = findUser('profile', { id: userId });

		if (!userData) {
			return {
				error: true,
				metadata: {
					operation: 'dashboard',
					type: 'NOT_FOUND',
					message: 'User not found'
				}
			};
		}

		return { error: false, data: userData };
	}

	return { register, login, dashboard };
}

module.exports = createAuthUserServices;

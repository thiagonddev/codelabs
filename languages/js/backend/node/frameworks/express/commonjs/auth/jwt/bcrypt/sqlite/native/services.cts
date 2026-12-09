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
				error: {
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

		return { username, email };
	}

	async function login({ username, password }: AuthLoginUserValidation) {
		const user = findUser('authentication', { username });

		if (!user) {
			return {
				error: {
					type: 'INVALID_CREDENTIALS',
					message: 'Invalid username and/or password'
				}
			};
		}

		const passwordMatches = await bcrypt.compare(password, user.password);

		if (!passwordMatches) {
			return {
				error: {
					type: 'INVALID_CREDENTIALS',
					message: 'Invalid username and/or password'
				}
			};
		}

		const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });

		return { token };
	}

	function dashboard(userId: number | undefined) {
		if (userId === undefined) {
			return {
				error: {
					type: 'UNAUTHORIZED',
					message: 'Unauthorized'
				}
			};
		}

		const userData = findUser('profile', { id: userId });

		if (!userData) {
			return {
				error: {
					type: 'NOT_FOUND',
					message: 'User not found'
				}
			};
		}

		return { userData };
	}

	return { register, login, dashboard };
}

module.exports = createAuthUserServices;

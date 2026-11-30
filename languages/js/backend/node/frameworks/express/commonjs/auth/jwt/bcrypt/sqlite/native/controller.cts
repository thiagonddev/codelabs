import type { DatabaseSync } from 'node:sqlite';
import type { RequestHandler } from 'express';

import type Bcrypt from 'bcrypt';
import type JWT from 'jsonwebtoken';

import type {
	AuthUserSchema,
	AuthUserController,
	AuthRegisterUserValidation
} from '../../../../../../../../shared/auth/types';

const bcrypt = require('bcrypt') as typeof Bcrypt;
const jwt = require('jsonwebtoken') as typeof JWT;

const { validateUserData } = require('../../../../../../../../shared/auth/validation.ts');

const {
	authRegisterUserValidationSchema,
	authLoginUserValidationSchema
} = require('../../../../../../../../shared/auth/validation.schema.ts');

const createAuthUserRepository = require('./repository.cjs');

const { StatusCodes } = require('../../../../../../../../shared/types.ts');

function createAuthUserController(
	db: DatabaseSync,
	schema: AuthUserSchema,
	jwtSecret: string
): AuthUserController {
	const {
		CREATED,
		BUSINESS_ERROR,
		UNAUTHORIZED_ERROR,
		DUPLICATE_ERROR,
		NOT_FOUND_ERROR,
		SERVER_ERROR
	} = StatusCodes;

	const { createUser, findUser } = createAuthUserRepository(db, schema);

	const registerAuthUser: RequestHandler = async (req, res) => {
		try {
			const valid = validateUserData(authRegisterUserValidationSchema, req.body);

			if (!valid.data) {
				return res.status(BUSINESS_ERROR).json(valid.errors);
			}

			const { username, email, password }: AuthRegisterUserValidation = valid.data;

			const existingUser = findUser('registration', { username, email });

			if (existingUser) {
				return res.status(DUPLICATE_ERROR).json({
					error: 'User already exists'
				});
			}

			const hashedPassword = await bcrypt.hash(password, 12);

			createUser({
				username,
				email,
				password: hashedPassword
			});

			return res.status(CREATED).json({
				username,
				email
			});
		} catch (error) {
			console.error(error);

			return res.status(SERVER_ERROR).json({
				error: 'Server error'
			});
		}
	};

	const loginAuthUser: RequestHandler = async (req, res) => {
		try {
			const valid = validateUserData(authLoginUserValidationSchema, req.body);

			if (!valid.data) {
				return res.status(BUSINESS_ERROR).json(valid.errors);
			}

			const { username, password } = valid.data;

			const user = findUser('authentication', { username });

			if (!user) {
				return res.status(UNAUTHORIZED_ERROR).json({
					error: 'Invalid username and/or password'
				});
			}

			const passwordMatches = await bcrypt.compare(password, user.password);

			if (!passwordMatches) {
				return res.status(UNAUTHORIZED_ERROR).json({
					error: 'Invalid username and/or password'
				});
			}

			const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '1h' });

			return res.json({ token });
		} catch (error) {
			console.error(error);

			return res.status(SERVER_ERROR).json({
				error: 'Server error'
			});
		}
	};

	const getAuthUser: RequestHandler = (req, res) => {
		try {
			if (req.userId === undefined) {
				return res.status(UNAUTHORIZED_ERROR).json({
					error: 'Unauthorized'
				});
			}

			const user = findUser('profile', { id: req.userId });

			if (!user) {
				return res.status(NOT_FOUND_ERROR).json({
					error: 'User not found'
				});
			}

			return res.json(user);
		} catch (error) {
			console.error(error);

			return res.status(SERVER_ERROR).json({
				error: 'Server error'
			});
		}
	};

	return {
		registerAuthUser,
		loginAuthUser,
		getAuthUser
	};
}

module.exports = createAuthUserController;

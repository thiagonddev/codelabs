import type { DatabaseSync } from 'node:sqlite';
import type { RequestHandler } from 'express';

import type {
	AuthUserSchema,
	AuthUserController,
	AuthRegisterUserValidation
} from '../../../../../../../../shared/auth/types';

const { validateUserData } = require('../../../../../../../../shared/auth/validation.ts');

const {
	authRegisterUserValidationSchema,
	authLoginUserValidationSchema
} = require('../../../../../../../../shared/auth/validation.schema.ts');

const createAuthUserServices = require('./services.cjs');

const { StatusCodes } = require('../../../../../../../../shared/types.ts');

function createAuthUserController(db: DatabaseSync, schema: AuthUserSchema): AuthUserController {
	const {
		CREATED,
		BUSINESS_ERROR,
		UNAUTHORIZED_ERROR,
		DUPLICATE_ERROR,
		NOT_FOUND_ERROR,
		SERVER_ERROR
	} = StatusCodes;

	const { register, login, dashboard } = createAuthUserServices(db, schema);

	const registerAuthUser: RequestHandler = async (req, res) => {
		try {
			const validUser = validateUserData(authRegisterUserValidationSchema, req.body);

			if (!validUser.data) {
				return res.status(BUSINESS_ERROR).json(validUser.errors);
			}

			const { username, email, password }: AuthRegisterUserValidation = validUser.data;

			const userRegister = await register({ username, email, password });

			if (userRegister.error?.type === 'DUPLICATE_USER') {
				return res.status(DUPLICATE_ERROR).json({ error: userRegister.error.message });
			}

			return res.status(CREATED).json({
				username: userRegister.username,
				email: userRegister.email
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

			const loginUser = await login({ username, password });

			if (loginUser.error?.type === 'INVALID_CREDENTIALS') {
				return res.status(UNAUTHORIZED_ERROR).json({
					error: loginUser.error.message
				});
			}

			return res.json({ token: loginUser.token });
		} catch (error) {
			console.error(error);

			return res.status(SERVER_ERROR).json({
				error: 'Server error'
			});
		}
	};

	const getAuthUser: RequestHandler = (req, res) => {
		try {
			const userDashboard = dashboard(req.userId);

			if (userDashboard.error?.type === 'UNAUTHORIZED') {
				return res.status(UNAUTHORIZED_ERROR).json({
					error: userDashboard.error.message
				});
			}

			if (userDashboard.error?.type === 'NOT_FOUND') {
				return res.status(NOT_FOUND_ERROR).json({
					error: userDashboard.error.message
				});
			}

			return res.json(userDashboard.userData);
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

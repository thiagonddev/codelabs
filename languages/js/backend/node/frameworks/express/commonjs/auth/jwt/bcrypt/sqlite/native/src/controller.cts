import type { DatabaseSync } from 'node:sqlite';
import type { RequestHandler } from 'express';

import type {
	AuthUserSchema,
	AuthUserController,
	AuthRegisterUserValidation
} from '../../../../../../../../../shared/auth/types';

const { validateUserInput } = require('../../../../../../../../../shared/validation.ts');

const {
	authRegisterUserValidationSchema,
	authLoginUserValidationSchema
} = require('../../../../../../../../../shared/auth/validation.schema.ts');

const createAuthUserServices = require('./services.cjs');

const { StatusCodes } = require('../../../../../../../../../shared/types.ts');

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
			const bodyInput = validateUserInput(authRegisterUserValidationSchema, req.body);

			if (!bodyInput.success) {
				return res.status(BUSINESS_ERROR).json(bodyInput);
			}

			const { username, email, password }: AuthRegisterUserValidation = bodyInput.data;

			const userRegister = await register({ username, email, password });

			if (!userRegister.success) {
				return res.status(DUPLICATE_ERROR).json(userRegister);
			}

			return res.status(CREATED).json(userRegister);
		} catch (error) {
			console.error(error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'registration',
					type: 'SERVER_ERROR',
					message: 'Server error'
				}
			});
		}
	};

	const loginAuthUser: RequestHandler = async (req, res) => {
		try {
			const bodyInput = validateUserInput(authLoginUserValidationSchema, req.body);

			if (!bodyInput.success) {
				return res.status(BUSINESS_ERROR).json(bodyInput);
			}

			const { username, password } = bodyInput.data;

			const loginUser = await login({ username, password });

			if (!loginUser.success) {
				return res.status(UNAUTHORIZED_ERROR).json(loginUser);
			}

			return res.json(loginUser);
		} catch (error) {
			console.error(error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'login',
					type: 'SERVER_ERROR',
					message: 'Server error'
				}
			});
		}
	};

	const getAuthUser: RequestHandler = (req, res) => {
		try {
			const userDashboard = dashboard(req.userId);

			if (!userDashboard.success) {
				switch (userDashboard.metadata.type) {
					case 'UNAUTHORIZED':
						return res.status(UNAUTHORIZED_ERROR).json(userDashboard);

					case 'NOT_FOUND':
						return res.status(NOT_FOUND_ERROR).json(userDashboard);
					default:
						console.error('Unexpected dashboard failure:', userDashboard);

						return res.status(SERVER_ERROR).json({
							success: false,
							metadata: {
								operation: 'dashboard',
								type: 'SERVER_ERROR',
								message: 'Server error'
							}
						});
				}
			}

			return res.json(userDashboard);
		} catch (error) {
			console.error(error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'dashboard',
					type: 'SERVER_ERROR',
					message: 'Server error'
				}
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

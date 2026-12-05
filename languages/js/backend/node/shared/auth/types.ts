import type z from 'zod';

import type { RequestHandler } from 'express';

import type { BaseDBUserSchema } from '../database/types';

import {
	authRegisterUserValidationSchema,
	authLoginUserValidationSchema
} from './validation.schema';

export type AuthUserSchema = BaseDBUserSchema & {
	queries: {
		userRegisterMatch: string;
		userInsert: string;
		userLoginMatch: string;
		userPayload: string;
	};
};

export type AuthUserController = {
	registerAuthUser: RequestHandler;
	loginAuthUser: RequestHandler;
	getAuthUser: RequestHandler;
};

export type AuthRegisterUserValidation = z.infer<typeof authRegisterUserValidationSchema>;

export type AuthLoginUserValidation = z.infer<typeof authLoginUserValidationSchema>;

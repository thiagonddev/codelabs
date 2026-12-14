import z from 'zod';

import { baseUserValidationSchema } from './validation';

export const userMessageParamsValidationSchema = z.object({
	page: z.coerce
		.number('Page must be an integer number')
		.int()
		.positive('Page must be at least of size 1')
		.default(1),
	limit: z.coerce
		.number('Limit must be an integer number')
		.int()
		.positive('Limit must be at least of size 1')
		.max(100, 'Limit must not exceed 100 items')
		.default(10)
});

export const userMessageInputValidationSchema = baseUserValidationSchema.extend({
	message: z
		.string()
		.trim()
		.min(10, 'Message must be at least 10 characters long')
		.max(2000, 'Message must not exceed 2,000 characters long')
});

export const userMessageValidationSchema = userMessageInputValidationSchema.extend({
	id: z.int().positive()
});

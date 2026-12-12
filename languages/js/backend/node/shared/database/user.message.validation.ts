import z from 'zod';

import { baseUserValidationSchema } from './validation';

export const userMessageParamsValidationSchema = z.object({
	page: z.coerce.number().int().positive().catch(1),
	limit: z.coerce
		.number()
		.int()
		.positive()
		.max(100)
		.transform((limit) => Math.min(limit, 100))
		.catch(10)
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

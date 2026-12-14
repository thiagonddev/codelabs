import type { ZodObject } from 'zod';

export function validateUserData(validationSchema: ZodObject, userData: unknown) {
	const result = validationSchema.safeParse(userData);

	if (!result.success) {
		const errors = result.error.issues.map((issue) => ({
			field: issue.path,
			message: issue.message
		}));

		return {
			data: null,
			errors
		};
	}

	return {
		data: result.data,
		errors: null
	};
}

import type { ZodType } from 'zod';

export function validateUserInput<TSchema extends ZodType>(
	validationSchema: TSchema,
	userInput: unknown
) {
	const validInput = validationSchema.safeParse(userInput);

	if (!validInput.success) {
		const errors = validInput.error.issues.map((issue) => ({
			field: issue.path,
			message: issue.message
		}));

		return {
			success: false,
			data: null,
			errors
		};
	}

	return {
		success: true,
		errors: null,
		data: validInput.data
	};
}

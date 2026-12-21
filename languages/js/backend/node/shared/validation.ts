import type { ZodType } from 'zod';

export function validateUserInput<TSchema extends ZodType>(
	validationSchema: TSchema,
	userInput: unknown
) {
	try {
		const validInput = validationSchema.safeParse(userInput);

		if (!validInput.success) {
			const errors = validInput.error.issues.map((issue) => ({
				field: issue.path,
				message: issue.message
			}));

			return {
				success: false,
				data: [],
				errors
			};
		}

		return {
			success: true,
			errors: [],
			data: validInput.data
		};
	} catch (error) {
		console.error('Something wrong happened on input validation:', error);
		throw error;
	}
}

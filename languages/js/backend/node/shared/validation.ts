import type { ZodType, z } from 'zod';

type ValidationResult<T> =
	| {
			success: true;
			data: T;
			errors: [];
	  }
	| {
			success: false;
			data: [];
			errors: {
				field: PropertyKey[];
				message: string;
			}[];
	  };

export function validateUserInput<TSchema extends ZodType>(
	validationSchema: TSchema,
	userInput: unknown
): ValidationResult<z.infer<TSchema>> {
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
		data: validInput.data,
		errors: []
	};
}

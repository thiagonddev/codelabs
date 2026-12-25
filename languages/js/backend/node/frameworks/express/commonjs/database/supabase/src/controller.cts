import type { RequestHandler } from 'express';

import type Statuses from '../../../../../../shared/types';

import type {
	BaseUserValidation,
	UserMessageInput,
	UserMessageController
} from '../../../../../../shared/database/user.message.types';

const { baseUserValidationSchema } = require('../../../../../../shared/database/validation.ts');

const {
	userMessageInputValidationSchema
} = require('../../../../../../shared/database/user.message.validation.ts');

const {
	userMessageIdValidationSchema
} = require('../../../../../../shared/database/user.message.validation.ts');

const createSupabaseUserMessageRepository = require('./repository.cjs');

const { validateUserInput } = require('../../../../../../shared/validation.ts');

const { StatusCodes } = require('../../../../../../shared/types.ts') as typeof Statuses;

function createSupabaseUserMessageController(): UserMessageController {
	const { CREATED, BAD_REQUEST_ERROR, BUSINESS_ERROR, NOT_FOUND_ERROR, SERVER_ERROR } =
		StatusCodes;

	const { findAll, createAuthor, createMessage, deleteById } =
		createSupabaseUserMessageRepository();

	const indexAuthors: RequestHandler = async (_req, res) => {
		try {
			const data = await findAll('authors');

			if (!data) {
				return res.json({
					success: true,
					data: {}
				});
			}

			return res.json({
				success: true,
				data: {
					authors: data
				}
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL SELECT authors query:\n', error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'index_authors',
					type: 'SERVER_ERROR',
					message: 'Something went wrong'
				}
			});
		}
	};

	const indexMessages: RequestHandler = async (_req, res) => {
		try {
			const data = await findAll('messages');

			if (!data) {
				return res.json({
					success: true,
					data: {}
				});
			}

			return res.json({
				success: true,
				data: {
					messages: data
				}
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL SELECT messages query:\n', error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'index_messages',
					type: 'SERVER_ERROR',
					message: 'Something went wrong'
				}
			});
		}
	};

	const storeAuthor: RequestHandler = async (req, res) => {
		const { success, data, errors } = validateUserInput(baseUserValidationSchema, req.body);

		if (!success) {
			return res.status(BUSINESS_ERROR).json({
				success: false,
				metadata: {
					operation: 'store_author',
					type: 'VALIDATION_ERROR',
					errors
				}
			});
		}

		const { username, email }: BaseUserValidation = data;

		try {
			const { success, data } = await createAuthor({ username, email });

			if (!data) {
				return res.json({
					success,
					data: {}
				});
			}

			console.info(
				`The author ${data.username} with ID ${data.id} was successfully created!`
			);

			return res.status(CREATED).json({
				success,
				data: {
					author_id: data.id
				}
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL INSERT author query:\n', error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'store_author',
					type: 'SERVER_ERROR',
					message: 'Something went wrong'
				}
			});
		}
	};

	const storeMessage: RequestHandler = async (req, res) => {
		const { success, data, errors } = validateUserInput(
			userMessageInputValidationSchema,
			req.body
		);

		if (!success) {
			return res.status(BUSINESS_ERROR).json({
				success: false,
				metadata: {
					operation: 'store_message',
					type: 'VALIDATION_ERROR',
					errors
				}
			});
		}

		const { email, message }: UserMessageInput = data;

		try {
			const { success, data, metadata } = await createMessage({ email, message });

			if (!success) {
				console.error("It wasn't possible to retrieve the author");
				return res.status(NOT_FOUND_ERROR).json({ success, metadata });
			}

			const { id } = data;

			console.info(`The message with ID ${id} was successfully created!`);

			return res.status(CREATED).json({
				success,
				data: {
					message_id: id
				}
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL INSERT message query:\n', error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'store_message',
					type: 'SERVER_ERROR',
					message: 'Something went wrong'
				}
			});
		}
	};

	const deleteAuthor: RequestHandler = async (req, res) => {
		const { success, data, errors } = validateUserInput(userMessageIdValidationSchema, {
			id: req.params.id
		});

		if (!success) {
			return res.status(BAD_REQUEST_ERROR).json({
				success: false,
				metadata: {
					operation: 'delete_author',
					type: 'VALIDATION_ERROR',
					errors
				}
			});
		}

		const { id } = data;

		try {
			const { success, data } = await deleteById('authors', id);

			if (!data) {
				return res.status(NOT_FOUND_ERROR).json({
					success: false,
					metadata: {
						operation: 'delete_author',
						type: 'NOT_FOUND',
						message: 'Author not found'
					}
				});
			}

			console.info(
				`The author ${data.username} with ID ${data.id} was successfully deleted!`
			);

			return res.json({
				success,
				data
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL DELETE author query:', error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'delete_author',
					type: 'SERVER_ERROR',
					message: 'Something went wrong'
				}
			});
		}
	};

	const deleteMessage: RequestHandler = async (req, res) => {
		const { success, data, errors } = validateUserInput(userMessageIdValidationSchema, {
			id: req.params.id
		});

		if (!success) {
			return res.status(BAD_REQUEST_ERROR).json({
				success: false,
				metadata: {
					operation: 'delete_message',
					type: 'VALIDATION_ERROR',
					errors
				}
			});
		}

		const { id } = data;

		try {
			const { success, data } = await deleteById('messages', id);

			if (!data) {
				return res.status(NOT_FOUND_ERROR).json({
					success: false,
					metadata: {
						operation: 'delete_message',
						type: 'NOT_FOUND',
						message: 'Message not found'
					}
				});
			}

			console.info(`The message with ID ${data.id} was successfully deleted!`);

			return res.json({
				success,
				data
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL DELETE author query:', error);

			return res.status(SERVER_ERROR).json({
				success: false,
				metadata: {
					operation: 'delete_message',
					type: 'SERVER_ERROR',
					message: 'Something went wrong'
				}
			});
		}
	};

	return { indexAuthors, indexMessages, storeAuthor, storeMessage, deleteAuthor, deleteMessage };
}

module.exports = createSupabaseUserMessageController;

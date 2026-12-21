import type { DatabaseSync } from 'node:sqlite';
import type { RequestHandler } from 'express';

import type Statuses from '../../../../../../../shared/types';

import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';
import type { UserMessageRepositoryFactory } from '../../../../../../../shared/database/sqlite/user.message.types';

import type {
	BaseUserValidation,
	UserMessageController,
	UserMessageInput
} from '../../../../../../../shared/database/user.message.types';

const createUserMessageRepository = require('./repository.cjs') as UserMessageRepositoryFactory;

const { baseUserValidationSchema } = require('../../../../../../../shared/database/validation.ts');

const {
	userMessageInputValidationSchema,
	userMessageIdValidationSchema
} = require('../../../../../../../shared/database/user.message.validation.ts');

const { validateUserInput } = require('../../../../../../../shared/validation.ts');

const { StatusCodes } = require('../../../../../../../shared/types.ts') as typeof Statuses;

function createUserMessageController(
	db: DatabaseSync,
	schema: UserMessageSchema
): UserMessageController {
	const { findAll, createAuthor, createMessage, deleteById } = createUserMessageRepository(
		db,
		schema
	);

	const { CREATED, BAD_REQUEST_ERROR, BUSINESS_ERROR, NOT_FOUND_ERROR, SERVER_ERROR } =
		StatusCodes;

	const indexAuthors: RequestHandler = (req, res) => {
		try {
			const authors = findAll('authors');

			if (authors.length === 0) {
				return res.json({
					success: true,
					data: authors
				});
			}

			console.log(`There are ${authors.length} author(s) in this database`);

			return res.json({
				success: true,
				data: authors
			});
		} catch (error) {
			console.error('Error executing SQLite SELECT * authors query:', error);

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

	const indexMessages: RequestHandler = (_req, res) => {
		try {
			const messages = findAll('messages');

			if (messages.length === 0) {
				return res.json({
					success: true,
					data: messages
				});
			}

			console.log(`There are ${messages.length} message(s) in this database`);

			return res.json({
				success: true,
				data: messages
			});
		} catch (error) {
			console.error('Error executing SQLite SELECT * messages query:', error);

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

	const storeAuthor: RequestHandler = (req, res) => {
		try {
			const bodyData = validateUserInput(baseUserValidationSchema, req.body);

			if (!bodyData.success) {
				return res.status(BUSINESS_ERROR).json({
					success: false,
					metadata: {
						operation: 'store_author',
						type: 'VALIDATION_ERROR',
						errors: bodyData.errors
					}
				});
			}

			const { username, email }: BaseUserValidation = bodyData.data;

			const authorId = createAuthor({ username, email });

			if (!authorId) {
				return res.status(SERVER_ERROR).json({
					success: false,
					metadata: {
						operation: 'store_author',
						type: 'SERVER_ERROR',
						message: 'Failed to retrieve author ID'
					}
				});
			}

			return res.status(CREATED).json({
				success: true,
				data: {
					author_id: authorId.id
				}
			});
		} catch (error) {
			console.error('Error executing SQLite INSERT author query:', error);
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

	const storeMessage: RequestHandler = (req, res) => {
		const bodyData = validateUserInput(userMessageInputValidationSchema, req.body);

		if (!bodyData.success) {
			return res.status(BUSINESS_ERROR).json({
				success: false,
				metadata: {
					operation: 'store_message',
					type: 'VALIDATION_ERROR',
					errors: bodyData.errors
				}
			});
		}

		const { email, message }: UserMessageInput = bodyData.data;

		try {
			const messageId = createMessage({ email, message });

			if (!messageId) {
				return res.status(NOT_FOUND_ERROR).json({
					success: false,
					metadata: {
						operation: 'store_message',
						type: 'NOT_FOUND',
						message: 'No author found'
					}
				});
			}

			console.info(`The message with ID ${messageId.id} was successfully added!`);

			return res.status(CREATED).json({
				success: true,
				data: {
					message_id: messageId.id
				}
			});
		} catch (error) {
			console.error('Error executing SQLite INSERT message query:', error);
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

	const deleteAuthor: RequestHandler = (req, res) => {
		const authorIdParam = validateUserInput(userMessageIdValidationSchema, {
			id: req.params.id
		});

		if (!authorIdParam.success) {
			return res.status(BAD_REQUEST_ERROR).json({
				success: false,
				metadata: {
					operation: 'delete_author',
					type: 'INVALID_ID',
					errors: authorIdParam.errors
				}
			});
		}

		const { id } = authorIdParam.data;

		try {
			const deletedAuthor = deleteById('author', id);

			if (!deletedAuthor) {
				return res.status(NOT_FOUND_ERROR).send({
					success: false,
					metadata: {
						operation: 'delete_author',
						type: 'NOT_FOUND',
						message: 'User not found'
					}
				});
			}

			console.info(`The author with ID ${id} was successfully deleted!`);

			return res.json({
				success: true,
				data: deletedAuthor
			});
		} catch (error) {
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

	const deleteMessage: RequestHandler = (req, res) => {
		const messageIdParam = validateUserInput(userMessageIdValidationSchema, {
			id: req.params.id
		});

		if (!messageIdParam.success) {
			return res.status(BAD_REQUEST_ERROR).json({
				success: false,
				metadata: {
					operation: 'delete_message',
					type: 'INVALID_ID',
					errors: messageIdParam.errors
				}
			});
		}

		const { id } = messageIdParam.data;

		try {
			const deletedMessage = deleteById('message', id);

			if (!deletedMessage) {
				return res.status(NOT_FOUND_ERROR).send({
					success: false,
					metadata: {
						operation: 'delete_message',
						type: 'NOT_FOUND',
						message: 'Message not found'
					}
				});
			}

			console.info(`The message with ID ${id} was successfully deleted!`);

			return res.json({
				success: true,
				data: deletedMessage
			});
		} catch (error) {
			console.error('Error executing SQLite DELETE query:', error);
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

	return {
		indexAuthors,
		storeAuthor,
		deleteAuthor,
		indexMessages,
		storeMessage,
		deleteMessage
	};
}

module.exports = createUserMessageController;

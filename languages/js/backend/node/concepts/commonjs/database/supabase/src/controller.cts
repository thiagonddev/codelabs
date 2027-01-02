import type { IncomingMessage, ServerResponse } from 'node:http';

import type Statuses from '../../../../../shared/types';

import type {
	BaseUserValidation,
	UserMessageInput
} from '../../../../../shared/database/user.message.types';
import { userMessageIdValidationSchema } from '../../../../../shared/database/user.message.validation';

const { StatusCodes } = require('../../../../../shared/types.ts') as typeof Statuses;

const { baseUserValidationSchema } = require('../../../../../shared/database/validation.ts');

const {
	userMessageInputValidationSchema
} = require('../../../../../shared/database/user.message.validation.ts');

const { validateUserInput } = require('../../../../../shared/validation.ts');

const createSupabaseUserMessageRepository = require('./repository.cjs');

function createSupabaseUserMessageController(_req: IncomingMessage, res: ServerResponse) {
	const { OK, CREATED, NOT_FOUND_ERROR, SERVER_ERROR } = StatusCodes;

	const {
		findAuthors,
		createAuthor,
		deleteAuthorById,
		findMessages,
		createMessage,
		deleteMessageById
	} = createSupabaseUserMessageRepository();

	const indexAuthors = async () => {
		try {
			const { success, data } = await findAuthors();

			if (!data) {
				res.writeHead(OK, {
					'Content-Type': 'application/json'
				});

				return res.end(
					JSON.stringify({
						success,
						data: []
					})
				);
			}

			res.writeHead(OK, {
				'Content-Type': 'application/json'
			});

			return res.end(
				JSON.stringify({
					success,
					data
				})
			);
		} catch (error) {
			throw error;
		}
	};

	const indexMessages = async () => {
		try {
			const { success, data } = await findMessages();

			if (!data) {
				res.writeHead(OK, {
					'Content-Type': 'application/json'
				});

				return res.end(
					JSON.stringify({
						success,
						data: []
					})
				);
			}

			res.writeHead(OK, {
				'Content-Type': 'application/json'
			});

			return res.end(
				JSON.stringify({
					success,
					data
				})
			);
		} catch (error) {
			throw error;
		}
	};

	const storeAuthor = async (author: BaseUserValidation) => {
		const { success, data, errors } = validateUserInput(baseUserValidationSchema, author);

		if (!success) {
			return {
				success,
				metadata: {
					operation: 'store_author',
					type: 'VALIDATION_ERROR',
					errors
				}
			};
		}

		const { username, email }: BaseUserValidation = data;

		try {
			const { success, data } = await createAuthor({ username, email });

			if (!data) {
				res.writeHead(NOT_FOUND_ERROR, {
					'Content-Type': 'application/json'
				});

				return res.end(
					JSON.stringify({
						success: false,
						metadata: {
							operation: 'store_author',
							type: 'NOT_FOUND',
							message: 'Author not found'
						}
					})
				);
			}

			const { id, username: name } = data;

			console.info(`The author ${name} with ID ${id} was successfully added!`);

			res.writeHead(CREATED, {
				'Content-Type': 'application/json'
			});

			return res.end(
				JSON.stringify({
					success,
					data: {
						author_id: id
					}
				})
			);
		} catch (error) {
			throw error;
		}
	};

	const storeMessage = async (messageInput: UserMessageInput) => {
		const { success, data, errors } = validateUserInput(
			userMessageInputValidationSchema,
			messageInput
		);

		if (!success) {
			return {
				success,
				metadata: {
					operation: 'store_message',
					type: 'VALIDATION_ERROR',
					errors
				}
			};
		}

		const { email, message }: UserMessageInput = data;

		try {
			const { success, data } = await createMessage({ email, message });

			if (!data) {
				res.writeHead(NOT_FOUND_ERROR, {
					'Content-Type': 'application/json'
				});

				return res.end(
					JSON.stringify({
						success: false,
						metadata: {
							operation: 'store_message',
							type: 'NOT_FOUND',
							message: 'Message not found'
						}
					})
				);
			}

			const { id } = data;

			console.info(`The message with ID ${id} was successfully added!`);

			res.writeHead(CREATED, {
				'Content-Type': 'application/json'
			});

			return res.end(
				JSON.stringify({
					success,
					data: {
						message_id: id
					}
				})
			);
		} catch (error) {
			throw error;
		}
	};

	const deleteAuthor = async (authorId: number) => {
		try {
			const { success, data } = await deleteAuthorById(authorId);

			if (!data) {
				res.writeHead(NOT_FOUND_ERROR, {
					'Content-Type': 'application/json'
				});

				return res.end(
					JSON.stringify({
						success: false,
						metadata: {
							operation: 'delete_author',
							type: 'NOT_FOUND',
							message: 'Author not found'
						}
					})
				);
			}

			const { id, username, email } = data;

			console.info(`The author ${username} with ID ${id} was successfully deleted!`);

			res.writeHead(OK, {
				'Content-Type': 'application/json'
			});

			return res.end(
				JSON.stringify({
					success,
					data: {
						username,
						email
					}
				})
			);
		} catch (error) {
			throw error;
		}
	};

	const deleteMessage = async (authorId: number) => {
		try {
			const { success, data } = await deleteMessageById(authorId);

			if (!data) {
				res.writeHead(NOT_FOUND_ERROR, {
					'Content-Type': 'application/json'
				});

				return res.end(
					JSON.stringify({
						success: false,
						metadata: {
							operation: 'delete_message',
							type: 'NOT_FOUND',
							message: 'Message not found'
						}
					})
				);
			}

			console.info(`The message with ID ${data.id} was successfully deleted!`);

			res.writeHead(OK, {
				'Content-Type': 'application/json'
			});

			return res.end(
				JSON.stringify({
					success,
					data
				})
			);
		} catch (error) {
			throw error;
		}
	};

	return { indexAuthors, indexMessages, storeAuthor, storeMessage, deleteAuthor, deleteMessage };
}

module.exports = createSupabaseUserMessageController;

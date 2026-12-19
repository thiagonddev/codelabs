import type { DatabaseSync } from 'node:sqlite';
import type { RequestHandler } from 'express';

import type Statuses from '../../../../../../../shared/types';

import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';
import type { UserMessageRepositoryFactory } from '../../../../../../../shared/database/sqlite/user.message.types';
import type { UserMessageController } from '../../../../../../../shared/database/user.message.types';

const createUserMessageRepository = require('./repository.cjs') as UserMessageRepositoryFactory;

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
	const { findAll, create, deleteById } = createUserMessageRepository(db, schema);

	const { CREATED, BAD_REQUEST_ERROR, BUSINESS_ERROR, NOT_FOUND_ERROR, SERVER_ERROR } =
		StatusCodes;

	const indexUserMessages: RequestHandler = (_req, res) => {
		try {
			const messages = findAll();

			if (messages.length === 0) {
				return res.send('No messages were found');
			}

			console.log(`There are ${messages.length} message(s) in this database`);

			return res.json(messages);
		} catch (error) {
			console.error('Error executing SQLite SELECT * query:', error);

			return res.status(SERVER_ERROR).send('Something went wrong');
		}
	};

	const storeUserMessage: RequestHandler = (req, res) => {
		const bodyData = validateUserInput(userMessageInputValidationSchema, req.body);

		if (!bodyData.success) {
			return res.status(BUSINESS_ERROR).json({ success: false, metadata: bodyData.errors });
		}

		try {
			const createUser = create(bodyData);

			if (createUser.changes === 0) {
				throw new Error('No changes were made');
			}

			console.info(`${createUser.changes} message was successfully added!`);
			return res.status(CREATED).json({ success: true, metadata: createUser });
		} catch (error) {
			console.error('Error executing SQLite INSERT query:', error);
			return res.status(SERVER_ERROR).send('Something went wrong');
		}
	};

	const deleteUserMessage: RequestHandler = (req, res) => {
		const userIdParam = validateUserInput(userMessageIdValidationSchema, { id: req.params.id });

		if (!userIdParam.success) {
			return res
				.status(BAD_REQUEST_ERROR)
				.send({ success: false, metadata: userIdParam.errors });
		}

		const { id } = userIdParam.data;

		try {
			const deletedUser = deleteById(id);

			if (!deletedUser) {
				return res.status(NOT_FOUND_ERROR).send('User not found');
			}

			console.info(`The message with ID ${id} was successfully deleted!`);

			return res.json({
				success: true,
				data: deletedUser
			});
		} catch (error) {
			console.error('Error executing SQLite DELETE query:', error);
			return res.status(SERVER_ERROR).send('Something went wrong');
		}
	};

	return {
		indexUserMessages,
		storeUserMessage,
		deleteUserMessage
	};
}

module.exports = createUserMessageController;

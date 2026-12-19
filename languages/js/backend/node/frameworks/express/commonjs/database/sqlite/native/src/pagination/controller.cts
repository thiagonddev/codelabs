import type { DatabaseSync } from 'node:sqlite';
import type { RequestHandler } from 'express';

import type { UserMessageSchema } from '../../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';

import type { PaginatedUserMessageRepositoryFactory } from '../../../../../../../../shared/database/sqlite/user.message.types';

import type {
	UserMessageOffsetPaginationParams,
	UserMessageCursorPaginationParams,
	PaginatedUserMessageController
} from '../../../../../../../../shared/database/user.message.types';

import type Statuses from '../../../../../../../../shared/types';

const {
	userMessageOffsetParamsValidationSchema,
	userMessageCursorParamsValidationSchema
} = require('../../../../../../../../shared/database/user.message.validation.ts');

const { validateUserInput } = require('../../../../../../../../shared/validation.ts');

const { StatusCodes } = require('../../../../../../../../shared/types.ts') as typeof Statuses;

const createPaginatedUserMessageRepository =
	require('./repository.cjs') as PaginatedUserMessageRepositoryFactory;

function createPaginatedUserMessageController(
	db: DatabaseSync,
	schema: UserMessageSchema
): PaginatedUserMessageController {
	const { BAD_REQUEST_ERROR, NOT_FOUND_ERROR, SERVER_ERROR } = StatusCodes;

	const { offsetFindUserMessages, cursorFindUserMessages } = createPaginatedUserMessageRepository(
		db,
		schema
	);

	const offsetIndexUserMessages: RequestHandler = (req, res) => {
		const queryParams = validateUserInput(userMessageOffsetParamsValidationSchema, req.query);

		if (!queryParams.success) {
			return res
				.status(BAD_REQUEST_ERROR)
				.json({ success: false, metadata: queryParams.errors });
		}

		const { page, limit } = queryParams.data as UserMessageOffsetPaginationParams;

		const offset = (page - 1) * limit;

		try {
			const { data, totalItems } = offsetFindUserMessages(limit, offset);

			const totalPages = Math.max(Math.ceil(totalItems / limit), 1);

			const pagination = {
				page,
				limit,
				totalItems,
				totalPages,
				hasNextPage: page < totalPages,
				hasPreviousPage: page > 1
			};

			if (page > totalPages) {
				return res.status(NOT_FOUND_ERROR).json({
					success: false,
					metadata: {
						operation: 'offset',
						type: 'NON_EXISTENT_PAGE',
						message: 'Requested page does not exist'
					},
					pagination
				});
			}

			console.log(`There are ${totalItems} message(s) in this database`);

			return res.json({
				success: true,
				data,
				pagination
			});
		} catch (error) {
			console.error('Error executing SQLite pagination queries:', error);
			return res.status(SERVER_ERROR).send('Something went wrong');
		}
	};

	const cursorIndexUserMessages: RequestHandler = (req, res) => {
		try {
			const queryParams = validateUserInput(
				userMessageCursorParamsValidationSchema,
				req.query
			);

			if (!queryParams.success) {
				return res.status(BAD_REQUEST_ERROR).json({
					success: false,
					metadata: queryParams.errors
				});
			}

			const { cursor, limit } = queryParams.data as UserMessageCursorPaginationParams;

			const { data, hasNextPage, nextCursor } = cursorFindUserMessages(limit, cursor);

			return res.json({
				success: true,
				data,
				pagination: {
					limit,
					hasNextPage,
					nextCursor
				}
			});
		} catch (error) {
			console.error('Error executing SQLite cursor pagination queries:', error);
			return res.status(SERVER_ERROR).send('Something went wrong');
		}
	};
	return { offsetIndexUserMessages, cursorIndexUserMessages };
}

module.exports = createPaginatedUserMessageController;

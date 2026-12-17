import type { DatabaseSync } from 'node:sqlite';
import type { RequestHandler } from 'express';

import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/user.message.types';

import type {
	PaginatedUserMessageController,
	PaginatedUserMessageRepositoryFactory,
	UserMessageOffsetPaginationParams,
	UserMessageCursorPaginationParams
} from '../../../../../../../shared/database/user.message.types';

import type Statuses from '../../../../../../../shared/types';

const {
	userMessageOffsetParamsValidationSchema,
	userMessageCursorParamsValidationSchema
} = require('../../../../../../../shared/database/user.message.validation.ts');

const { validateUserData } = require('../../../../../../../shared/validation.ts');

const { StatusCodes } = require('../../../../../../../shared/types.ts') as typeof Statuses;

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
		try {
			const queryParams = validateUserData(
				userMessageOffsetParamsValidationSchema,
				req.query
			);

			if (!queryParams.data) {
				return res
					.status(BAD_REQUEST_ERROR)
					.json({ error: true, metadata: queryParams.errors });
			}

			const { page, limit } = queryParams.data as UserMessageOffsetPaginationParams;

			const offset = (page - 1) * limit;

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
					error: 'Requested page does not exist',
					pagination
				});
			}

			console.log(`There are ${totalItems} message(s) in this database`);

			return res.json({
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
			const queryParams = validateUserData(
				userMessageCursorParamsValidationSchema,
				req.query
			);

			if (!queryParams.data) {
				return res.status(BAD_REQUEST_ERROR).json({
					error: true,
					metadata: queryParams.errors
				});
			}

			const { cursor, limit } = queryParams.data as UserMessageCursorPaginationParams;

			const { data, hasNextPage, nextCursor } = cursorFindUserMessages(limit, cursor);

			return res.json({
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

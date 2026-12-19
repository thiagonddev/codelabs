import type { DatabaseSync } from 'node:sqlite';
import type { RequestHandler } from 'express';

import type z from 'zod';

import type { UserMessageSchema } from './sqlite/user.message.types';

import {
	userMessageInputValidationSchema,
	userMessageOffsetParamsValidationSchema,
	userMessageCursorParamsValidationSchema,
	userMessageValidationSchema
} from './user.message.validation';

type PreparedStatement = ReturnType<DatabaseSync['prepare']>;
type StatementMethod<T extends 'all' | 'get' | 'run'> = ReturnType<PreparedStatement[T]>;
type UserMessageFactory<T> = (db: DatabaseSync, schema: UserMessageSchema) => T;

export type UserMessageRepository = {
	findAll(): StatementMethod<'all'>;
	create(valid: { data: UserMessageInput }): StatementMethod<'run'>;
	deleteById(userId: number): StatementMethod<'get'>;
};

export type PaginatedUserMessageRepository = {
	offsetFindUserMessages(
		limit: number,
		offset: number
	): { data: StatementMethod<'all'>; totalItems: number };
	cursorFindUserMessages(
		limit: number,
		cursor: number | undefined
	): {
		data: StatementMethod<'all'>;
		hasNextPage: boolean;
		nextCursor: number | null;
	};
};

export type UserMessageController = {
	indexUserMessages: RequestHandler;
	storeUserMessage: RequestHandler;
	deleteUserMessage: RequestHandler;
};

export type PaginatedUserMessageController = {
	offsetIndexUserMessages: RequestHandler;
	cursorIndexUserMessages: RequestHandler;
};

export type UserMessageControllerFactory = UserMessageFactory<UserMessageController>;

export type PaginatedUserMessageControllerFactory =
	UserMessageFactory<PaginatedUserMessageController>;

export type UserMessageRepositoryFactory = UserMessageFactory<UserMessageRepository>;

export type PaginatedUserMessageRepositoryFactory =
	UserMessageFactory<PaginatedUserMessageRepository>;

export type UserMessage = z.infer<typeof userMessageValidationSchema>;
export type UserMessageInput = z.infer<typeof userMessageInputValidationSchema>;

export type UserMessageOffsetPaginationParams = z.infer<
	typeof userMessageOffsetParamsValidationSchema
>;

export type UserMessageCursorPaginationParams = z.infer<
	typeof userMessageCursorParamsValidationSchema
>;

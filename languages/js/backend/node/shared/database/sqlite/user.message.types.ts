import type { DatabaseSync } from 'node:sqlite';

import type { UserMessageSchema } from './configs/schema/user.message.schema.types';

import type {
	UserMessageInput,
	UserMessageController,
	UserMessageFactory,
	PaginatedUserMessageController
} from '../user.message.types';

type PreparedStatement = ReturnType<DatabaseSync['prepare']>;
type StatementMethod<T extends 'all' | 'get' | 'run'> = ReturnType<PreparedStatement[T]>;

type Params = [db: DatabaseSync, schema: UserMessageSchema];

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

export type UserMessageControllerFactory = UserMessageFactory<UserMessageController, Params>;

export type PaginatedUserMessageControllerFactory = UserMessageFactory<
	PaginatedUserMessageController,
	Params
>;

export type UserMessageRepositoryFactory = UserMessageFactory<UserMessageRepository, Params>;

export type PaginatedUserMessageRepositoryFactory = UserMessageFactory<
	PaginatedUserMessageRepository,
	Params
>;

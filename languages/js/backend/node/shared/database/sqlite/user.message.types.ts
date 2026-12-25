import type { DatabaseSync } from 'node:sqlite';

import type { UserMessageSchema } from './configs/schema/user.message.schema.types';

import type {
	UserMessageRepository,
	UserMessageController,
	UserMessageFactory,
	PaginatedUserMessageController
} from '../user.message.types';

type PreparedStatement = ReturnType<DatabaseSync['prepare']>;
type StatementMethod<T extends 'all' | 'get' | 'run'> = ReturnType<PreparedStatement[T]>;

type Params = [db: DatabaseSync, schema: UserMessageSchema];

export type SQLiteUserMessageRepository = UserMessageRepository<{
	findAll: StatementMethod<'all'>;
	createAuthor: StatementMethod<'get'>;
	createMessage: StatementMethod<'get'>;
	deleteById: StatementMethod<'get'>;
}>;

export type PaginatedUserMessageRepository = {
	offsetFindMessages(
		limit: number,
		offset: number
	): { data: StatementMethod<'all'>; totalItems: number };
	cursorFindMessages(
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

export type UserMessageRepositoryFactory = UserMessageFactory<SQLiteUserMessageRepository, Params>;

export type PaginatedUserMessageRepositoryFactory = UserMessageFactory<
	PaginatedUserMessageRepository,
	Params
>;

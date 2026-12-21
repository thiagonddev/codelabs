import type { BaseDBUserSchema } from '../../../types';

export type UserMessagePaginationSchema = {
	selectOffsetPaginatedMessages: string;
	selectCursorPaginatedMessages: string;
};

export type UserMessageSchema = BaseDBUserSchema & {
	queries: UserMessagePaginationSchema & {
		selectAllAuthors: string;
		upsertAuthor: string;
		deleteAuthor: string;
		selectAllMessages: string;
		insertMessage: string;
		deleteMessage: string;
		countMessages: string;
	};
};

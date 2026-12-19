import type { BaseDBUserSchema } from '../../../types';

export type UserMessagePaginationSchema = {
	selectOffsetPaginatedUserMessages: string;
	selectCursorPaginatedUserMessages: string;
};

export type UserMessageSchema = BaseDBUserSchema & {
	queries: UserMessagePaginationSchema & {
		selectAllUserMessages: string;
		insertUserMessage: string;
		deleteUserMessage: string;
		countUserMessages: string;
	};
};

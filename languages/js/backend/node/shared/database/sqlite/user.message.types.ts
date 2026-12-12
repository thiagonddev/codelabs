import type { BaseDBUserSchema } from '../types';

export type UserMessageSchema = BaseDBUserSchema & {
	queries: {
		countUserMessages: string;
		selectAllUserMessages: string;
		selectPaginatedUserMessages: string;
		insertUserMessage: string;
		deleteUserMessage: string;
	};
};

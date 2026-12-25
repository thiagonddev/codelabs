import type { RequestHandler } from 'express';

import type z from 'zod';

import { baseUserValidationSchema } from './validation';

import {
	userMessageValidationSchema,
	userMessageInputValidationSchema,
	userMessageOffsetParamsValidationSchema,
	userMessageCursorParamsValidationSchema
} from './user.message.validation';

export type UserMessageFactory<T, P extends unknown[]> = (...args: P) => T;

export type UserMessageController = {
	indexAuthors: RequestHandler;
	storeAuthor: RequestHandler;
	deleteAuthor: RequestHandler;
	indexMessages: RequestHandler;
	storeMessage: RequestHandler;
	deleteMessage: RequestHandler;
};

export type PaginatedUserMessageController = {
	offsetIndexMessages: RequestHandler;
	cursorIndexMessages: RequestHandler;
};

type UserMessageRepositoryReturns = {
	findAll: unknown;
	createAuthor: unknown;
	createMessage: unknown;
	deleteById: unknown;
};

export type UserMessageRepository<T extends UserMessageRepositoryReturns> = {
	findAll(type: 'authors' | 'messages'): T['findAll'];
	createAuthor(data: BaseUserValidation): T['createAuthor'];
	createMessage(data: UserMessageInput): T['createMessage'];
	deleteById(type: 'author' | 'message', id: number): T['deleteById'];
};

export type UserMessage = z.infer<typeof userMessageValidationSchema>;

export type BaseUserValidation = z.infer<typeof baseUserValidationSchema>;
export type UserMessageInput = z.infer<typeof userMessageInputValidationSchema>;

export type UserMessageOffsetPaginationParams = z.infer<
	typeof userMessageOffsetParamsValidationSchema
>;

export type UserMessageCursorPaginationParams = z.infer<
	typeof userMessageCursorParamsValidationSchema
>;

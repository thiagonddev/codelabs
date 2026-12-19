import type { RequestHandler } from 'express';

import type z from 'zod';

import {
	userMessageInputValidationSchema,
	userMessageValidationSchema,
	userMessageOffsetParamsValidationSchema,
	userMessageCursorParamsValidationSchema
} from './user.message.validation';

export type UserMessageFactory<T, P extends unknown[]> = (...args: P) => T;

export type UserMessageController = {
	indexUserMessages: RequestHandler;
	storeUserMessage: RequestHandler;
	deleteUserMessage: RequestHandler;
};

export type PaginatedUserMessageController = {
	offsetIndexUserMessages: RequestHandler;
	cursorIndexUserMessages: RequestHandler;
};

export type UserMessage = z.infer<typeof userMessageValidationSchema>;
export type UserMessageInput = z.infer<typeof userMessageInputValidationSchema>;

export type UserMessageOffsetPaginationParams = z.infer<
	typeof userMessageOffsetParamsValidationSchema
>;

export type UserMessageCursorPaginationParams = z.infer<
	typeof userMessageCursorParamsValidationSchema
>;

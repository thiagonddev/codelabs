import type { UserMessageSchema, UserMessagePaginationSchema } from './user.message.schema.types';

import { baseDBUserSchema } from './schema';

const selectAllUserMessagesQuery = `
    SELECT * FROM messages;
`;

const selectOffsetPaginatedUserMessagesQuery = `
    SELECT *
    FROM messages
    ORDER BY id ASC
    LIMIT :limit
    OFFSET :offset;
`;

const selectCursorPaginatedUserMessagesQuery = `
    SELECT *
    FROM messages
    WHERE id > :cursor
    ORDER BY id ASC
    LIMIT :limit
`;

const countUserMessagesQuery = `
    SELECT COUNT(*) AS totalItems
    FROM messages
`;

const insertUserMessageQuery = `
    INSERT INTO messages (username, email, message)
    VALUES (:username, :email, :message);
`;

const deleteUserMessageQuery = `
    DELETE FROM messages
    WHERE (id = :id)
    RETURNING id, username, email, message
`;

const paginatedUserMessageSchema: UserMessagePaginationSchema = {
	selectOffsetPaginatedUserMessages: selectOffsetPaginatedUserMessagesQuery,
	selectCursorPaginatedUserMessages: selectCursorPaginatedUserMessagesQuery
};

export const DBUserMessageSchema: UserMessageSchema = {
	...baseDBUserSchema,
	queries: {
		selectAllUserMessages: selectAllUserMessagesQuery,
		insertUserMessage: insertUserMessageQuery,
		deleteUserMessage: deleteUserMessageQuery,
		countUserMessages: countUserMessagesQuery,
		...paginatedUserMessageSchema
	}
};

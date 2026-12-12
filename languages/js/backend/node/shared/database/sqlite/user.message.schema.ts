import type { UserMessageSchema } from './user.message.types';

import { baseDBUserSchema } from './schema';

const selectAllUserMessagesQuery = `
    SELECT * FROM messages;
`;

const selectPaginatedUserMessagesQuery = `
    SELECT *
    FROM messages
    ORDER BY id ASC
    LIMIT :limit
    OFFSET :offset;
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

export const DBUserMessageSchema: UserMessageSchema = {
	...baseDBUserSchema,
	queries: {
		countUserMessages: countUserMessagesQuery,
		selectAllUserMessages: selectAllUserMessagesQuery,
		selectPaginatedUserMessages: selectPaginatedUserMessagesQuery,
		insertUserMessage: insertUserMessageQuery,
		deleteUserMessage: deleteUserMessageQuery
	}
};

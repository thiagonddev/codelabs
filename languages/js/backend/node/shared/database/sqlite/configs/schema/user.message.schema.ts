import type { UserMessageSchema, UserMessagePaginationSchema } from './user.message.schema.types';

import { baseDBUserSchema } from './schema';

const selectAllAuthorsQuery = `
    SELECT *
    FROM authors
`;

const selectAllMessagesQuery = `
    SELECT *
    FROM messages
`;

const selectOffsetPaginatedMessagesQuery = `
    SELECT
        messages.id,
        authors.username,
        authors.email,
        messages.message
    FROM messages
    INNER JOIN authors
        ON authors.id = messages.author_id
    ORDER BY messages.id ASC
    LIMIT :limit
    OFFSET :offset;
`;

const selectCursorPaginatedMessagesQuery = `
     SELECT
        messages.id,
        authors.username,
        authors.email,
        messages.message
    FROM messages
    INNER JOIN authors
        ON authors.id = messages.author_id
    WHERE messages.id > :cursor
    ORDER BY messages.id ASC
    LIMIT :limit;
`;

const countUserMessagesQuery = `
    SELECT COUNT(*) AS totalItems
    FROM messages;
`;

const upsertAuthorQuery = `
    INSERT INTO authors (username, email)
    VALUES (:username, :email)
    ON CONFLICT(email)
    DO UPDATE SET username = excluded.username
    RETURNING id;
`;

const insertMessageQuery = `
    INSERT INTO messages (author_id, message)
    SELECT id, :message
    FROM authors
    WHERE email = :email
    RETURNING id;
`;

const deleteAuthorQuery = `
    DELETE FROM authors
    WHERE (id = :id)
    RETURNING *;
`;

const deleteMessageQuery = `
    DELETE FROM messages
    WHERE (id = :id)
    RETURNING *;
`;

const paginatedMessageSchema: UserMessagePaginationSchema = {
	selectOffsetPaginatedMessages: selectOffsetPaginatedMessagesQuery,
	selectCursorPaginatedMessages: selectCursorPaginatedMessagesQuery
};

export const DBUserMessageSchema: UserMessageSchema = {
	...baseDBUserSchema,
	queries: {
		selectAllAuthors: selectAllAuthorsQuery,
		upsertAuthor: upsertAuthorQuery,
		deleteAuthor: deleteAuthorQuery,
		countMessages: countUserMessagesQuery,
		...paginatedMessageSchema,
		insertMessage: insertMessageQuery,
		selectAllMessages: selectAllMessagesQuery,
		deleteMessage: deleteMessageQuery
	}
};

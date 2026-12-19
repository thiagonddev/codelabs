import type { DatabaseSync } from 'node:sqlite';

import type { UserMessage } from '../../../../../../../../shared/database/user.message.types';
import type { UserMessageSchema } from '../../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';
import type { PaginatedUserMessageRepository } from '../../../../../../../../shared/database/sqlite/user.message.types';

function createPaginatedUserMessageRepository(
	db: DatabaseSync,
	schema: UserMessageSchema
): PaginatedUserMessageRepository {
	const offsetFindUserMessages = (limit: number, offset: number = 0) => {
		const data = db
			.prepare(schema.queries.selectOffsetPaginatedUserMessages)
			.all({ limit, offset });

		const count = db.prepare(schema.queries.countUserMessages).get();

		if (!count) {
			throw new Error('SQLite COUNT query returned no result');
		}

		return {
			success: true,
			data,
			totalItems: Number(count.totalItems)
		};
	};

	const cursorFindUserMessages = (limit: number, cursor: number | undefined = 0) => {
		const rows = db.prepare(schema.queries.selectCursorPaginatedUserMessages).all({
			cursor: cursor,
			limit: limit + 1
		}) as UserMessage[];

		const hasNextPage = rows.length > limit;

		const data = rows.slice(0, limit);

		const lastMessage = data.at(-1);

		return {
			success: true,
			data,
			hasNextPage,
			nextCursor: hasNextPage && lastMessage ? lastMessage.id : null
		};
	};

	return { offsetFindUserMessages, cursorFindUserMessages };
}

module.exports = createPaginatedUserMessageRepository;

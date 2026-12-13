import type { DatabaseSync } from 'node:sqlite';

import type { UserMessageSchema } from '../../../../../../shared/database/sqlite/user.message.types';

import type {
	UserMessageRepository,
	UserMessageInput
} from '../../../../../../shared/database/user.message.types';

function createUserMessageRepository(
	db: DatabaseSync,
	schema: UserMessageSchema
): UserMessageRepository {
	function findAll() {
		return db.prepare(schema.queries.selectAllUserMessages).all();
	}

	function findPaginatedUsers(limit: number, offset: number = 0) {
		const data = db.prepare(schema.queries.selectPaginatedUserMessages).all({ limit, offset });
		const count = db.prepare(schema.queries.countUserMessages).get();

		if (!count) {
			throw new Error('SQLite COUNT query returned no result');
		}

		return {
			data,
			totalItems: Number(count.totalItems)
		};
	}

	function create(valid: { data: UserMessageInput }) {
		return db.prepare(schema.queries.insertUserMessage).run(valid.data);
	}

	function deleteById(userId: number) {
		return db.prepare(schema.queries.deleteUserMessage).get({ id: userId });
	}

	return { findAll, findPaginatedUsers, create, deleteById };
}

module.exports = createUserMessageRepository;

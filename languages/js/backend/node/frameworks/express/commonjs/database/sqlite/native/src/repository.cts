import type { DatabaseSync } from 'node:sqlite';

import type { UserMessageInput } from '../../../../../../../shared/database/user.message.types';
import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';
import type { UserMessageRepository } from '../../../../../../../shared/database/sqlite/user.message.types';

function createUserMessageRepository(
	db: DatabaseSync,
	schema: UserMessageSchema
): UserMessageRepository {
	const findAll = () => {
		return db.prepare(schema.queries.selectAllUserMessages).all();
	};

	const create = (valid: { data: UserMessageInput }) => {
		return db.prepare(schema.queries.insertUserMessage).run(valid.data);
	};

	const deleteById = (userId: number) => {
		return db.prepare(schema.queries.deleteUserMessage).get({ id: userId });
	};

	return { findAll, create, deleteById };
}

module.exports = createUserMessageRepository;

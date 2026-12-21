import type { DatabaseSync } from 'node:sqlite';

import type {
	BaseUserValidation,
	UserMessageInput
} from '../../../../../../../shared/database/user.message.types';
import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';
import type { UserMessageRepository } from '../../../../../../../shared/database/sqlite/user.message.types';

function createUserMessageRepository(
	db: DatabaseSync,
	schema: UserMessageSchema
): UserMessageRepository {
	const findAll = (type: 'authors' | 'messages') => {
		if (type === 'authors') return db.prepare(schema.queries.selectAllAuthors).all();
		return db.prepare(schema.queries.selectAllMessages).all();
	};

	const createAuthor = ({ username, email }: BaseUserValidation) => {
		return db.prepare(schema.queries.upsertAuthor).get({
			username,
			email
		});
	};

	const createMessage = ({ email, message }: UserMessageInput) => {
		return db.prepare(schema.queries.insertMessage).get({
			email,
			message
		});
	};

	const deleteById = (type: 'author' | 'message', id: number) => {
		if (type === 'author') return db.prepare(schema.queries.deleteAuthor).get({ id });
		return db.prepare(schema.queries.deleteMessage).get({ id });
	};

	return { findAll, createAuthor, createMessage, deleteById };
}

module.exports = createUserMessageRepository;

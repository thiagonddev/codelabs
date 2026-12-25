import type { DatabaseSync } from 'node:sqlite';

import type {
	BaseUserValidation,
	UserMessageInput
} from '../../../../../../../shared/database/user.message.types';
import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';

import type { SQLiteUserMessageRepository } from '../../../../../../../shared/database/sqlite/user.message.types';

function createSQLiteUserMessageRepository(
	db: DatabaseSync,
	schema: UserMessageSchema
): SQLiteUserMessageRepository {
	const findAll = (type: 'authors' | 'messages') => {
		if (type === 'authors') {
			try {
				return db.prepare(schema.queries.selectAllAuthors).all();
			} catch (error) {
				console.error('Error executing findAll authors query:', error);
				throw error;
			}
		}

		try {
			return db.prepare(schema.queries.selectAllMessages).all();
		} catch (error) {
			console.error('Error executing findAll messages query:', error);
			throw error;
		}
	};

	const createAuthor = ({ username, email }: BaseUserValidation) => {
		try {
			return db.prepare(schema.queries.upsertAuthor).get({
				username,
				email
			});
		} catch (error) {
			console.error('Error executing createAuthor query:', error);
			throw error;
		}
	};

	const createMessage = ({ email, message }: UserMessageInput) => {
		try {
			return db.prepare(schema.queries.insertMessage).get({
				email,
				message
			});
		} catch (error) {
			console.error('Error executing createMessage query:', error);
			throw error;
		}
	};

	const deleteById = (type: 'author' | 'message', id: number) => {
		if (type === 'author') {
			try {
				return db.prepare(schema.queries.deleteAuthor).get({ id });
			} catch (error) {
				console.error('Error executing deleteById query:', error);
				throw error;
			}
		}

		try {
			return db.prepare(schema.queries.deleteMessage).get({ id });
		} catch (error) {
			console.error('Error executing deleteById query:', error);
			throw error;
		}
	};

	return { findAll, createAuthor, createMessage, deleteById };
}

module.exports = createSQLiteUserMessageRepository;

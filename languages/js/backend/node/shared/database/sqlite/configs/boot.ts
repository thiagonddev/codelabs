import type { DatabaseSync as DBConfigType } from 'node:sqlite';

import type { BaseDBUserSchema } from '../../types';
import { DatabaseSync } from 'node:sqlite';

export function initDatabase(schema: BaseDBUserSchema) {
	let db: DBConfigType | null = null;

	try {
		db = new DatabaseSync('sqlite.db');

		const { createTable, foreignKeys } = schema;

		const dbInitQueries = `${createTable} ${foreignKeys}`;

		db.exec(dbInitQueries);

		return { success: true, db, schema, error: null };
	} catch (error) {
		try {
			db?.close();
		} catch (closeError) {
			error = new AggregateError(
				[error, closeError],
				'Database initialization and cleanup both failed.'
			);
		}

		console.error('Error initializing SQLite database:', error);

		return { success: false, db: null, error };
	}
}

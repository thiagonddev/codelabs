import type { BaseDBUserSchema } from '../../../types';

const authorsTable = `
    CREATE TABLE IF NOT EXISTS authors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE
    );
`;

const messagesTable = `
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_id INTEGER NOT NULL,
        message TEXT NOT NULL,

        FOREIGN KEY (author_id) 
            REFERENCES authors(id)
            ON DELETE CASCADE
    );
`;

const foreignKeysQuery = `PRAGMA foreign_keys = ON;`;

const createTableQuery = `${authorsTable} ${messagesTable}`;

export const baseDBUserSchema: BaseDBUserSchema = {
	createTable: createTableQuery,
	foreignKeys: foreignKeysQuery
};

import type HTTP from 'node:http';
import type SQLite from 'node:sqlite';

import type Statuses from '../../../../../shared/types';

const { DatabaseSync } = require('node:sqlite') as typeof SQLite;

const http = require('node:http') as typeof HTTP;

const {
	DBUserMessageSchema
} = require('../../../../../shared/database/sqlite/configs/schema/user.message.schema.ts');

const { StatusCodes } = require('../../../../../shared/types.ts') as typeof Statuses;

const { VALID_PORT } = require('../../../../../shared/server/port.ts');

const db = new DatabaseSync('sqlite.db');

try {
	db.exec(DBUserMessageSchema.createTable);
} catch (error) {
	console.error('Error executing SQLite CREATE TABLE command:', error);
	process.exit(1);
}

const server = http.createServer((req, res) => {
	let parsedURL: URL;

	try {
		parsedURL = new URL(req.url ?? '/', 'http://localhost');
	} catch (error) {
		res.writeHead(400, { 'Content-Type': 'text/plain' });
		return res.end('Invalid request URL');
	}

	const { OK, CREATED, BAD_REQUEST_ERROR, NOT_FOUND_ERROR, SERVER_ERROR } = StatusCodes;

	if (req.method === 'GET' && parsedURL.pathname === '/') {
		try {
			const query = db.prepare(DBUserMessageSchema.queries.selectAllUserMessages);

			const messages = query.all();

			if (messages.length === 0) {
				res.writeHead(200, { 'Content-Type': 'text/plain' });
				return res.end('No messages were found');
			}

			console.log(`There are ${messages.length} message(s) in this database`);
			console.log(messages);

			res.writeHead(OK, { 'Content-Type': 'application/json' });

			return res.end(JSON.stringify(messages));
		} catch (error) {
			console.error('Error executing SQLite SELECT query:', error);

			res.writeHead(SERVER_ERROR, {
				'Content-Type': 'text/plain'
			});

			return res.end('Something went wrong');
		}
	} else if (req.method === 'POST' && parsedURL.pathname === '/') {
		try {
			const query = db.prepare(DBUserMessageSchema.queries.insertUserMessage);

			const result = query.run({
				username: 'Thiago Nogueira',
				email: 'thiagond360@gmail.com',
				message: 'This is a INSERT SQL statement!'
			});

			if (result.changes === 0) {
				throw new Error('No changes were made');
			}

			console.log(`${result.changes} message was successfully added!`);

			res.writeHead(CREATED, {
				'Content-Type': 'application/json'
			});

			return res.end(JSON.stringify({ success: true, result }));
		} catch (error) {
			console.error('Error executing SQLite INSERT query:', error);

			res.writeHead(SERVER_ERROR, {
				'Content-Type': 'text/plain'
			});

			return res.end('Something went wrong');
		}
	} else if (req.method === 'DELETE' && parsedURL.pathname === '/') {
		const id = parsedURL.searchParams.get('id');

		const userId = Number(id);

		if (!id || Number.isNaN(userId)) {
			res.writeHead(BAD_REQUEST_ERROR, {
				'Content-Type': 'text/plain'
			});

			return res.end('Missing or invalid ID');
		}

		try {
			const query = db.prepare(DBUserMessageSchema.queries.deleteUserMessage);

			const result = query.get({ id: userId });

			if (!result) {
				res.writeHead(NOT_FOUND_ERROR, {
					'Content-Type': 'text/plain'
				});

				return res.end('User not found');
			}

			console.log(`The message with ID ${userId} was successfully deleted!`);

			res.writeHead(OK, { 'Content-Type': 'application/json' });

			return res.end(
				JSON.stringify({
					success: true,
					deletedUser: result
				})
			);
		} catch (error) {
			console.error('Error executing SQLite DELETE query:', error);

			res.writeHead(SERVER_ERROR, {
				'Content-Type': 'text/plain'
			});

			return res.end('Something went wrong');
		}
	}

	res.writeHead(NOT_FOUND_ERROR, {
		'Content-Type': 'text/plain'
	});

	res.end('Route not found');
});

server.listen(VALID_PORT, () => {
	console.log(`Server listening on port ${VALID_PORT}`);
});

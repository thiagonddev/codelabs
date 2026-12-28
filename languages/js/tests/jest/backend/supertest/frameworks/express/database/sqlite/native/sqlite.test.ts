import type { DatabaseSync as DBConfigType } from 'node:sqlite';

import type {
	BaseUserValidation,
	UserMessageInput
} from '../../../../../../../../../backend/node/shared/database/user.message.types';

import { DatabaseSync } from 'node:sqlite';

import request from 'supertest';

import { DBUserMessageSchema } from '../../../../../../../../../backend/node/shared/database/sqlite/configs/schema/user.message.schema';

import createApp from '../../../../../../../../../backend/node/frameworks/express/commonjs/database/sqlite/native/src/app.cjs';

const authorMocks: BaseUserValidation[] = [
	{
		username: 'Thiago Nogueira',
		email: 'thiagond360@gmail.com'
	},
	{
		username: 'John Doe',
		email: 'johndoe@gmail.com'
	}
];

const messageMocks: UserMessageInput[] = [
	{
		email: 'thiagond360@gmail.com',
		message: 'This is an INSERT SQL statement!'
	},
	{
		email: 'johndoe@gmail.com',
		message: 'It worked twice in a row!'
	}
];

describe('Express SQLite app', () => {
	let db: DBConfigType;
	let app: ReturnType<typeof createApp>;

	const upsertAuthor = (author: BaseUserValidation) =>
		db.prepare(DBUserMessageSchema.queries.upsertAuthor).get(author);

	const upsertAuthors = (authors = authorMocks) => authors.map(upsertAuthor);

	const insertMessage = (message: UserMessageInput) =>
		db.prepare(DBUserMessageSchema.queries.insertMessage).get(message);

	const insertMessages = (messages = messageMocks) => messages.map(insertMessage);

	const getAuthors = () => db.prepare(DBUserMessageSchema.queries.selectAllAuthors).all();

	const getMessages = () => db.prepare(DBUserMessageSchema.queries.selectAllMessages).all();

	beforeEach(() => {
		jest.spyOn(console, 'log').mockImplementation(() => {});
		jest.spyOn(console, 'info').mockImplementation(() => {});
		jest.spyOn(console, 'error').mockImplementation(() => {});

		db = new DatabaseSync(':memory:');

		db.exec(DBUserMessageSchema.foreignKeys);
		db.exec(DBUserMessageSchema.createTable);

		app = createApp(db, DBUserMessageSchema);
	});

	afterEach(() => {
		jest.restoreAllMocks();
		db.close();
	});

	describe('GET /authors', () => {
		it('should return an empty array when no authors exist', async () => {
			const response = await request(app).get('/authors');

			expect(response.status).toBe(200);
			expect(response.body).toEqual({
				success: true,
				data: []
			});
		});

		it('should return all authors as JSON', async () => {
			upsertAuthors();

			const response = await request(app).get('/authors');

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data).toHaveLength(authorMocks.length);
			expect(response.body.data).toEqual(
				expect.arrayContaining(
					authorMocks.map((author, index) => ({
						id: index + 1,
						...author
					}))
				)
			);
		});

		it('should return 500 when the SELECT query cannot be prepared', async () => {
			const errorSpy = jest.spyOn(console, 'error');

			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Database error');
			});

			const response = await request(app).get('/authors');

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'index_authors',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite SELECT * authors query:',
				expect.any(Error)
			);
		});

		it('should return 500 when the SELECT query fails during execution', async () => {
			const errorSpy = jest.spyOn(console, 'error');

			jest.spyOn(db, 'prepare').mockReturnValue({
				all: jest.fn().mockImplementation(() => {
					throw new Error('Database execution error');
				})
			} as never);

			const response = await request(app).get('/authors');

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'index_authors',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite SELECT * authors query:',
				expect.any(Error)
			);
		});

		it('should not expose database errors to the client', async () => {
			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Sensitive database information');
			});

			const response = await request(app).get('/authors');

			expect(response.status).toBe(500);
			expect(JSON.stringify(response.body)).not.toContain('Sensitive database information');
		});
	});

	describe('POST /authors', () => {
		it('should insert a valid author successfully', async () => {
			const response = await request(app).post('/authors').send(authorMocks[0]);

			expect(response.status).toBe(201);
			expect(response.body).toEqual({
				success: true,
				data: {
					author_id: 1
				}
			});

			expect(getAuthors()).toEqual([
				expect.objectContaining({
					id: 1,
					...authorMocks[0]
				})
			]);
		});

		it('should insert multiple authors successfully', async () => {
			for (const author of authorMocks) {
				const response = await request(app).post('/authors').send(author);

				expect(response.status).toBe(201);
				expect(response.body.success).toBe(true);
			}

			expect(getAuthors()).toHaveLength(authorMocks.length);
		});

		it('should update an existing author when its email already exists', async () => {
			const updatedAuthor = {
				...authorMocks[0],
				username: 'Thiago Updated'
			};

			await request(app).post('/authors').send(authorMocks[0]);

			const response = await request(app).post('/authors').send(updatedAuthor);

			expect(response.status).toBe(201);
			expect(response.body).toEqual({
				success: true,
				data: {
					author_id: 1
				}
			});

			expect(getAuthors()).toEqual([
				{
					id: 1,
					...updatedAuthor
				}
			]);
		});

		it('should insert trimmed values returned by the validation schema', async () => {
			const author = {
				username: '  Thiago Nogueira  ',
				email: '  thiagond360@gmail.com  '
			};

			const response = await request(app).post('/authors').send(author);

			expect(response.status).toBe(201);
			expect(getAuthors()).toEqual([
				expect.objectContaining({
					id: 1,
					username: 'Thiago Nogueira',
					email: 'thiagond360@gmail.com'
				})
			]);
		});

		it('should return 400 when the request contains malformed JSON', async () => {
			const response = await request(app)
				.post('/authors')
				.set('Content-Type', 'application/json')
				.send('{"username":');

			expect(response.status).toBe(400);
			expect(getAuthors()).toHaveLength(0);
		});

		it('should return 422 with validation issues when the request body is empty', async () => {
			const response = await request(app).post('/authors').send({});

			expect(response.status).toBe(422);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_author',
					type: 'VALIDATION_ERROR',
					errors: expect.arrayContaining([
						expect.objectContaining({
							field: expect.any(Array),
							message: expect.any(String)
						})
					])
				}
			});

			expect(getAuthors()).toHaveLength(0);
		});

		it.each([
			['invalid username type', { ...authorMocks[0], username: 123 }],
			['username shorter than 3 characters', { ...authorMocks[0], username: 'TN' }],
			['username longer than 30 characters', { ...authorMocks[0], username: 'T'.repeat(31) }],
			['empty username', { ...authorMocks[0], username: '' }],
			['invalid email type', { ...authorMocks[0], email: 123 }],
			['invalid email format', { ...authorMocks[0], email: 'invalid-email' }],
			['empty email', { ...authorMocks[0], email: '' }],
			[
				'missing username',
				{
					email: authorMocks[0].email
				}
			],
			[
				'missing email',
				{
					username: authorMocks[0].username
				}
			],
			['unexpected ID field', { ...authorMocks[0], id: 1 }],
			['unexpected additional field', { ...authorMocks[0], isAdmin: true }]
		])('should return 422 for %s', async (_description, body) => {
			const response = await request(app).post('/authors').send(body);

			expect(response.status).toBe(422);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_author',
					type: 'VALIDATION_ERROR',
					errors: expect.arrayContaining([
						expect.objectContaining({
							field: expect.any(Array),
							message: expect.any(String)
						})
					])
				}
			});

			expect(getAuthors()).toHaveLength(0);
		});

		it('should return 500 when the UPSERT query cannot be prepared', async () => {
			const errorSpy = jest.spyOn(console, 'error');

			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Database error');
			});

			const response = await request(app).post('/authors').send(authorMocks[0]);

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_author',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite INSERT author query:',
				expect.any(Error)
			);
		});

		it('should return 500 when the UPSERT query fails to retrieve the author ID', async () => {
			const getMock = jest.fn().mockReturnValue(undefined);

			jest.spyOn(db, 'prepare').mockReturnValue({
				get: getMock
			} as never);

			const response = await request(app).post('/authors').send(authorMocks[0]);

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_author',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(getMock).toHaveBeenCalledWith(authorMocks[0]);
		});

		it('should not expose database errors to the client', async () => {
			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Sensitive database information');
			});

			const response = await request(app).post('/authors').send(authorMocks[0]);

			expect(response.status).toBe(500);
			expect(JSON.stringify(response.body)).not.toContain('Sensitive database information');

			expect(getAuthors()).toHaveLength(0);
		});
	});

	describe('GET /posts', () => {
		it('should return an empty array when no messages exist', async () => {
			const response = await request(app).get('/posts');

			expect(response.status).toBe(200);
			expect(response.body).toEqual({
				success: true,
				data: []
			});
		});

		it('should return all messages as JSON', async () => {
			upsertAuthors();
			insertMessages();

			const response = await request(app).get('/posts');

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data).toHaveLength(messageMocks.length);
			expect(response.body.data).toEqual(
				expect.arrayContaining([
					{ id: 1, author_id: 1, message: messageMocks[0].message },
					{ id: 2, author_id: 2, message: messageMocks[1].message }
				])
			);
		});

		it('should return 500 when the SELECT query cannot be prepared', async () => {
			const errorSpy = jest.spyOn(console, 'error');

			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Database error');
			});

			const response = await request(app).get('/posts');

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'index_messages',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite SELECT * messages query:',
				expect.any(Error)
			);
		});

		it('should return 500 when the SELECT query fails during execution', async () => {
			const errorSpy = jest.spyOn(console, 'error');

			jest.spyOn(db, 'prepare').mockReturnValue({
				all: jest.fn().mockImplementation(() => {
					throw new Error('Database execution error');
				})
			} as never);

			const response = await request(app).get('/posts');

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'index_messages',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite SELECT * messages query:',
				expect.any(Error)
			);
		});

		it('should not expose database errors to the client', async () => {
			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Sensitive database information');
			});

			const response = await request(app).get('/posts');

			expect(response.status).toBe(500);
			expect(JSON.stringify(response.body)).not.toContain('Sensitive database information');
		});
	});

	describe('POST /posts', () => {
		it('should insert a valid message successfully', async () => {
			upsertAuthor(authorMocks[0]);

			const response = await request(app).post('/posts').send(messageMocks[0]);

			expect(response.status).toBe(201);
			expect(response.body).toEqual({
				success: true,
				data: {
					message_id: 1
				}
			});

			expect(getMessages()).toEqual([
				expect.objectContaining({
					id: 1,
					author_id: 1,
					message: messageMocks[0].message
				})
			]);
		});

		it('should insert multiple messages successfully', async () => {
			upsertAuthors();

			for (const message of messageMocks) {
				const response = await request(app).post('/posts').send(message);

				expect(response.status).toBe(201);
				expect(response.body.success).toBe(true);
			}

			expect(getMessages()).toHaveLength(messageMocks.length);
		});

		it('should insert trimmed values returned by the validation schema', async () => {
			upsertAuthor(authorMocks[0]);

			const message = {
				email: '  thiagond360@gmail.com  ',
				message: '  This is a valid message!  '
			};

			const response = await request(app).post('/posts').send(message);

			expect(response.status).toBe(201);
			expect(getMessages()).toEqual([
				expect.objectContaining({
					id: 1,
					author_id: 1,
					message: 'This is a valid message!'
				})
			]);
		});

		it('should return 400 when the request contains malformed JSON', async () => {
			const response = await request(app)
				.post('/posts')
				.set('Content-Type', 'application/json')
				.send('{"email":');

			expect(response.status).toBe(400);
			expect(getMessages()).toHaveLength(0);
		});

		it('should return 422 with validation issues when the request body is empty', async () => {
			const response = await request(app).post('/posts').send({});

			expect(response.status).toBe(422);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_message',
					type: 'VALIDATION_ERROR',
					errors: expect.arrayContaining([
						expect.objectContaining({
							field: expect.any(Array),
							message: expect.any(String)
						})
					])
				}
			});

			expect(getMessages()).toHaveLength(0);
		});

		it.each([
			['invalid email type', { ...messageMocks[0], email: 123 }],
			['invalid email format', { ...messageMocks[0], email: 'invalid-email' }],
			['empty email', { ...messageMocks[0], email: '' }],
			['invalid message type', { ...messageMocks[0], message: null }],
			['message shorter than 10 characters', { ...messageMocks[0], message: 'Too short' }],
			[
				'message longer than 2000 characters',
				{ ...messageMocks[0], message: 'T'.repeat(2001) }
			],
			['empty message', { ...messageMocks[0], message: '' }],
			[
				'missing email',
				{
					message: messageMocks[0].message
				}
			],
			[
				'missing message',
				{
					email: messageMocks[0].email
				}
			],
			['unexpected additional field', { ...messageMocks[0], isAdmin: true }]
		])('should return 422 for %s', async (_description, body) => {
			const response = await request(app).post('/posts').send(body);

			expect(response.status).toBe(422);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_message',
					type: 'VALIDATION_ERROR',
					errors: expect.arrayContaining([
						expect.objectContaining({
							field: expect.any(Array),
							message: expect.any(String)
						})
					])
				}
			});

			expect(getMessages()).toHaveLength(0);
		});

		it('should return 404 when the author does not exist', async () => {
			const response = await request(app).post('/posts').send(messageMocks[0]);

			expect(response.status).toBe(404);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_message',
					type: 'NOT_FOUND',
					message: 'No author found'
				}
			});

			expect(getMessages()).toHaveLength(0);
		});

		it('should return 500 when the INSERT query cannot be prepared', async () => {
			upsertAuthor(authorMocks[0]);

			const errorSpy = jest.spyOn(console, 'error');

			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Database error');
			});

			const response = await request(app).post('/posts').send(messageMocks[0]);

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_message',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite INSERT message query:',
				expect.any(Error)
			);
		});

		it('should return 500 when the INSERT query fails during execution', async () => {
			upsertAuthor(authorMocks[0]);

			const errorSpy = jest.spyOn(console, 'error');
			const getMock = jest.fn().mockImplementation(() => {
				throw new Error('Database execution error');
			});

			jest.spyOn(db, 'prepare').mockReturnValue({
				get: getMock
			} as never);

			const response = await request(app).post('/posts').send(messageMocks[0]);

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'store_message',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(getMock).toHaveBeenCalledWith(messageMocks[0]);
			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite INSERT message query:',
				expect.any(Error)
			);
		});

		it('should not expose database errors to the client', async () => {
			upsertAuthor(authorMocks[0]);

			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Sensitive database information');
			});

			const response = await request(app).post('/posts').send(messageMocks[0]);

			expect(response.status).toBe(500);
			expect(JSON.stringify(response.body)).not.toContain('Sensitive database information');

			expect(getMessages()).toHaveLength(0);
		});
	});

	describe('DELETE /authors/:id', () => {
		beforeEach(() => {
			upsertAuthors();
		});

		it('should delete an existing author successfully', async () => {
			const response = await request(app).delete('/authors/1');

			expect(response.status).toBe(200);
			expect(response.body).toEqual({
				success: true,
				data: {
					id: 1,
					...authorMocks[0]
				}
			});

			expect(getAuthors()).toHaveLength(authorMocks.length - 1);
		});

		it('should delete an author and cascade their messages', async () => {
			insertMessages();

			const response = await request(app).delete('/authors/1');

			expect(response.status).toBe(200);
			expect(response.body).toEqual({
				success: true,
				data: {
					id: 1,
					...authorMocks[0]
				}
			});

			expect(getAuthors()).toHaveLength(1);
			expect(getMessages()).toEqual([
				expect.objectContaining({
					id: 2,
					author_id: 2,
					message: messageMocks[1].message
				})
			]);
		});

		it('should log the successful deletion', async () => {
			await request(app).delete('/authors/1');

			expect(console.info).toHaveBeenCalledWith(
				'The author with ID 1 was successfully deleted!'
			);
		});

		it.each([
			['nonnumeric ID', 'abc'],
			['zero ID', '0'],
			['negative ID', '-1'],
			['decimal ID', '1.5']
		])('should return 400 for a %s', async (_description, id) => {
			const response = await request(app).delete(`/authors/${id}`);

			expect(response.status).toBe(400);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_author',
					type: 'INVALID_ID',
					errors: expect.arrayContaining([
						expect.objectContaining({
							field: expect.any(Array),
							message: expect.any(String)
						})
					])
				}
			});

			expect(getAuthors()).toHaveLength(authorMocks.length);
		});

		it('should not execute the DELETE query for an invalid ID', async () => {
			const prepareSpy = jest.spyOn(db, 'prepare');

			const response = await request(app).delete('/authors/abc');

			expect(response.status).toBe(400);
			expect(prepareSpy).not.toHaveBeenCalled();
		});

		it('should return 404 when the author does not exist', async () => {
			const response = await request(app).delete('/authors/999');

			expect(response.status).toBe(404);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_author',
					type: 'NOT_FOUND',
					message: 'Author not found'
				}
			});

			expect(getAuthors()).toHaveLength(authorMocks.length);
		});

		it('should return 404 when the ID parameter is missing', async () => {
			const response = await request(app).delete('/authors');

			expect(response.status).toBe(404);
			expect(getAuthors()).toHaveLength(authorMocks.length);
		});

		it('should return 404 when the DELETE query returns no result', async () => {
			jest.spyOn(db, 'prepare').mockReturnValue({
				get: jest.fn().mockReturnValue(undefined)
			} as never);

			const response = await request(app).delete('/authors/1');

			expect(response.status).toBe(404);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_author',
					type: 'NOT_FOUND',
					message: 'Author not found'
				}
			});
		});

		it('should return 500 when the DELETE query cannot be prepared', async () => {
			const errorSpy = jest.spyOn(console, 'error');

			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Database error');
			});

			const response = await request(app).delete('/authors/1');

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_author',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing deleteById query:',
				expect.any(Error)
			);

			expect(getAuthors()).toHaveLength(authorMocks.length);
		});

		it('should return 500 when the DELETE query fails during execution', async () => {
			const errorSpy = jest.spyOn(console, 'error');
			const getMock = jest.fn().mockImplementation(() => {
				throw new Error('Database execution error');
			});

			jest.spyOn(db, 'prepare').mockReturnValue({
				get: getMock
			} as never);

			const response = await request(app).delete('/authors/1');

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_author',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(getMock).toHaveBeenCalledWith({ id: 1 });
			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing deleteById query:',
				expect.any(Error)
			);
		});

		it('should not expose database errors to the client', async () => {
			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Sensitive database information');
			});

			const response = await request(app).delete('/authors/1');

			expect(response.status).toBe(500);
			expect(JSON.stringify(response.body)).not.toContain('Sensitive database information');

			expect(getAuthors()).toHaveLength(authorMocks.length);
		});
	});

	describe('DELETE /posts/:id', () => {
		beforeEach(() => {
			upsertAuthors();
			insertMessages();
		});

		it('should delete an existing message successfully', async () => {
			const response = await request(app).delete('/posts/1');

			expect(response.status).toBe(200);
			expect(response.body).toEqual({
				success: true,
				data: {
					id: 1,
					author_id: 1,
					message: messageMocks[0].message
				}
			});

			expect(getMessages()).toHaveLength(messageMocks.length - 1);
			expect(getAuthors()).toHaveLength(authorMocks.length);
		});

		it('should log the successful deletion', async () => {
			await request(app).delete('/posts/1');

			expect(console.info).toHaveBeenCalledWith(
				'The message with ID 1 was successfully deleted!'
			);
		});

		it.each([
			['nonnumeric ID', 'abc'],
			['zero ID', '0'],
			['negative ID', '-1'],
			['decimal ID', '1.5']
		])('should return 400 for a %s', async (_description, id) => {
			const response = await request(app).delete(`/posts/${id}`);

			expect(response.status).toBe(400);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_message',
					type: 'INVALID_ID',
					errors: expect.arrayContaining([
						expect.objectContaining({
							field: expect.any(Array),
							message: expect.any(String)
						})
					])
				}
			});

			expect(getMessages()).toHaveLength(messageMocks.length);
		});

		it('should not execute the DELETE query for an invalid ID', async () => {
			const prepareSpy = jest.spyOn(db, 'prepare');

			const response = await request(app).delete('/posts/abc');

			expect(response.status).toBe(400);
			expect(prepareSpy).not.toHaveBeenCalled();
		});

		it('should return 404 when the message does not exist', async () => {
			const response = await request(app).delete('/posts/999');

			expect(response.status).toBe(404);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_message',
					type: 'NOT_FOUND',
					message: 'Message not found'
				}
			});

			expect(getMessages()).toHaveLength(messageMocks.length);
		});

		it('should return 404 when the ID parameter is missing', async () => {
			const response = await request(app).delete('/posts');

			expect(response.status).toBe(404);
			expect(getMessages()).toHaveLength(messageMocks.length);
		});

		it('should return 404 when the DELETE query returns no result', async () => {
			jest.spyOn(db, 'prepare').mockReturnValue({
				get: jest.fn().mockReturnValue(undefined)
			} as never);

			const response = await request(app).delete('/posts/1');

			expect(response.status).toBe(404);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_message',
					type: 'NOT_FOUND',
					message: 'Message not found'
				}
			});
		});

		it('should return 500 when the DELETE query cannot be prepared', async () => {
			const errorSpy = jest.spyOn(console, 'error');

			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Database error');
			});

			const response = await request(app).delete('/posts/1');

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_message',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite DELETE query:',
				expect.any(Error)
			);

			expect(getMessages()).toHaveLength(messageMocks.length);
		});

		it('should return 500 when the DELETE query fails during execution', async () => {
			const errorSpy = jest.spyOn(console, 'error');
			const getMock = jest.fn().mockImplementation(() => {
				throw new Error('Database execution error');
			});

			jest.spyOn(db, 'prepare').mockReturnValue({
				get: getMock
			} as never);

			const response = await request(app).delete('/posts/1');

			expect(response.status).toBe(500);
			expect(response.body).toEqual({
				success: false,
				metadata: {
					operation: 'delete_message',
					type: 'SERVER_ERROR',
					message: expect.any(String)
				}
			});

			expect(getMock).toHaveBeenCalledWith({ id: 1 });
			expect(errorSpy).toHaveBeenCalledWith(
				'Error executing SQLite DELETE query:',
				expect.any(Error)
			);
		});

		it('should not expose database errors to the client', async () => {
			jest.spyOn(db, 'prepare').mockImplementationOnce(() => {
				throw new Error('Sensitive database information');
			});

			const response = await request(app).delete('/posts/1');

			expect(response.status).toBe(500);
			expect(JSON.stringify(response.body)).not.toContain('Sensitive database information');

			expect(getMessages()).toHaveLength(messageMocks.length);
		});
	});
});

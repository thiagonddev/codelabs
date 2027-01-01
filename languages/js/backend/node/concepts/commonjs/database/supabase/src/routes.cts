import type { IncomingMessage, ServerResponse } from 'node:http';

import type Statuses from '../../../../../shared/types';

const { StatusCodes } = require('../../../../../shared/types.ts') as typeof Statuses;

const { validateUserInput } = require('../../../../../shared/validation.ts');

const {
	userMessageIdValidationSchema
} = require('../../../../../shared/database/user.message.validation.ts');

const createSupabaseUserMessageController = require('./controller.cjs');

async function createSupabaseUserMessageRoutes(req: IncomingMessage, res: ServerResponse) {
	const { INVALID_METHOD, BAD_REQUEST_ERROR, NOT_FOUND_ERROR } = StatusCodes;

	const { indexAuthors, storeAuthor, deleteAuthor, indexMessages, storeMessage, deleteMessage } =
		createSupabaseUserMessageController(req, res);

	const author = {
		username: 'Thiago Nogueira',
		email: 'thiagond360@gmail.com'
	};

	const message = {
		email: 'thiagond360@gmail.com',
		message: 'This is a INSERT SQL statement!'
	};

	try {
		switch (req.method) {
			case 'GET':
				if (!req.url) {
					res.writeHead(BAD_REQUEST_ERROR, {
						'Content-Type': 'application/json'
					});

					return res.end(
						JSON.stringify({
							success: false,
							metadata: {
								operation: 'get_route',
								type: 'BAD_REQUEST',
								message: 'The URL was formatted incorrectly.'
							}
						})
					);
				}

				switch (req.url) {
					case '/authors':
						return await indexAuthors();
					case '/messages':
						return await indexMessages();
					default:
						res.writeHead(NOT_FOUND_ERROR, {
							'Content-Type': 'application/json'
						});

						return res.end(
							JSON.stringify({
								success: false,
								metadata: {
									operation: 'get_route',
									type: 'NOT_FOUND',
									message: 'Route not found.'
								}
							})
						);
				}

			case 'POST':
				if (!req.url) {
					res.writeHead(BAD_REQUEST_ERROR, {
						'Content-Type': 'application/json'
					});

					return res.end(
						JSON.stringify({
							success: false,
							metadata: {
								operation: 'post_route',
								type: 'BAD_REQUEST',
								message: 'The URL was formatted incorrectly.'
							}
						})
					);
				}

				switch (req.url) {
					case '/authors':
						return await storeAuthor(author);
					case '/messages':
						return await storeMessage(message);
					default:
						res.writeHead(NOT_FOUND_ERROR, {
							'Content-Type': 'application/json'
						});

						return res.end(
							JSON.stringify({
								success: false,
								metadata: {
									operation: 'post_route',
									type: 'BAD_REQUEST',
									message: 'The URL was formatted incorrectly.'
								}
							})
						);
				}

			case 'DELETE':
				if (!req.url) {
					res.writeHead(BAD_REQUEST_ERROR, {
						'Content-Type': 'application/json'
					});

					return res.end(
						JSON.stringify({
							success: false,
							metadata: {
								operation: 'delete_route',
								type: 'BAD_REQUEST',
								message: 'The URL was formatted incorrectly.'
							}
						})
					);
				}

				const id = req.url.split('/')[2];

				if (!id) {
					res.writeHead(BAD_REQUEST_ERROR, {
						'Content-Type': 'application/json'
					});

					return res.end(
						JSON.stringify({
							success: false,
							metadata: {
								operation: 'delete_route',
								type: 'NOT_FOUND',
								message: 'Route not found'
							}
						})
					);
				}

				const { success, data, errors } = validateUserInput(userMessageIdValidationSchema, {
					id
				});

				if (!success) {
					res.writeHead(BAD_REQUEST_ERROR, {
						'Content-Type': 'application/json'
					});

					return res.end(
						JSON.stringify({
							success: false,
							metadata: {
								operation: 'delete_route',
								type: 'VALIDATION_ERROR',
								errors
							}
						})
					);
				}

				const { id: idParam } = data;

				switch (req.url) {
					case `/authors/${id}`:
						return await deleteAuthor(idParam);
					case `/messages/${id}`:
						return await deleteMessage(idParam);

					default:
						res.writeHead(NOT_FOUND_ERROR, {
							'Content-Type': 'application/json'
						});

						return res.end(
							JSON.stringify({
								success: false,
								metadata: {
									operation: 'delete_route',
									type: 'NOT_FOUND',
									message: 'Route not found'
								}
							})
						);
				}

			default:
				res.writeHead(INVALID_METHOD, {
					'Content-Type': 'application/json'
				});

				return res.end(
					JSON.stringify({
						success: false,
						metadata: {
							operation: 'route_method',
							type: 'BAD_REQUEST',
							message: 'Invalid method for this API'
						}
					})
				);
		}
	} catch (error) {
		throw error;
	}
}

module.exports = createSupabaseUserMessageRoutes;

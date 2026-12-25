import type { DatabaseSync } from 'node:sqlite';
import type { Router } from 'express';

import type {
	UserMessageControllerFactory,
	PaginatedUserMessageControllerFactory
} from '../../../../../../../shared/database/sqlite/user.message.types';

import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';

const express = require('express');

const createUserMessageController = require('./controller.cjs') as UserMessageControllerFactory;

const createSQLitePaginatedUserMessageController =
	require('./pagination/controller.cjs') as PaginatedUserMessageControllerFactory;

function createUserMessageRoutes(db: DatabaseSync, schema: UserMessageSchema) {
	const router: Router = express.Router();

	const { indexAuthors, storeAuthor, deleteAuthor, indexMessages, storeMessage, deleteMessage } =
		createUserMessageController(db, schema);

	const { offsetIndexMessages, cursorIndexMessages } = createSQLitePaginatedUserMessageController(
		db,
		schema
	);

	router.get('/authors', indexAuthors);
	router.post('/authors', storeAuthor);
	router.delete('/authors/:id', deleteAuthor);

	router.get('/posts', indexMessages);
	router.post('/posts', storeMessage);
	router.delete('/posts/:id', deleteMessage);

	router.get('/offset', offsetIndexMessages);
	router.get('/cursor', cursorIndexMessages);

	return router;
}

module.exports = createUserMessageRoutes;

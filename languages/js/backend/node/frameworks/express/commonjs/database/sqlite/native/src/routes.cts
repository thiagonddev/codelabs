import type { DatabaseSync } from 'node:sqlite';
import type { Router } from 'express';

import type {
	UserMessageControllerFactory,
	PaginatedUserMessageControllerFactory
} from '../../../../../../../shared/database/sqlite/user.message.types';

import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';

const express = require('express');

const createUserMessageController = require('./controller.cjs') as UserMessageControllerFactory;
const createPaginatedUserMessageController =
	require('./pagination/controller.cjs') as PaginatedUserMessageControllerFactory;

function createUserMessageRoutes(db: DatabaseSync, schema: UserMessageSchema) {
	const router: Router = express.Router();

	const { indexUserMessages, storeUserMessage, deleteUserMessage } = createUserMessageController(
		db,
		schema
	);
	const { offsetIndexUserMessages, cursorIndexUserMessages } =
		createPaginatedUserMessageController(db, schema);

	router.get('/', indexUserMessages);
	router.post('/', storeUserMessage);
	router.delete('/:id', deleteUserMessage);

	router.get('/offset', offsetIndexUserMessages);
	router.get('/cursor', cursorIndexUserMessages);

	return router;
}

module.exports = createUserMessageRoutes;

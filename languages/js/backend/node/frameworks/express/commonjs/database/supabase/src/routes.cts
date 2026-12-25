import type Express from 'express';

const createSupabaseUserMessageController = require('./controller.cjs');

const express = require('express') as typeof Express;

function createSupabaseUserMessageRoutes() {
	const router = express.Router();

	const { indexAuthors, storeAuthor, deleteAuthor, indexMessages, storeMessage, deleteMessage } =
		createSupabaseUserMessageController();

	router.get('/authors', indexAuthors);
	router.post('/authors', storeAuthor);
	router.delete('/authors/:id', deleteAuthor);

	router.get('/messages', indexMessages);
	router.post('/messages', storeMessage);
	router.delete('/messages/:id', deleteMessage);

	return router;
}

module.exports = createSupabaseUserMessageRoutes;

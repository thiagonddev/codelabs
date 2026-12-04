import type Express from 'express';

const createSupabaseUserMessageController = require('./controller.cjs');

const express = require('express') as typeof Express;

function createSupabaseUserMessageRoutes() {
	const router = express.Router();

	const controller = createSupabaseUserMessageController();

	router.get('/', controller.indexUserMessages);
	router.post('/', controller.storeUserMessage);
	router.delete('/', controller.deleteUserMessage);

	return router;
}

module.exports = createSupabaseUserMessageRoutes;

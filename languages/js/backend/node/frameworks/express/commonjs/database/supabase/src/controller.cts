import type { RequestHandler } from 'express';

import type z from 'zod';

import type { UserMessageController } from '../../../../../../shared/database/user.message.types';

const {
	userMessageInputValidationSchema
} = require('../../../../../../shared/database/user.message.validation.ts');

const createUserMessageRepository = require('./repository.cjs');

const { StatusCodes } = require('../../../../../../shared/types.ts');

function createSupabaseUserMessageController(): UserMessageController {
	const { CREATED, BUSINESS_ERROR, NOT_FOUND_ERROR, SERVER_ERROR } = StatusCodes;

	const { findAllUsers, createUser, findLastUser, deleteLastUser } =
		createUserMessageRepository();

	const indexUserMessages: RequestHandler = async (_req, res) => {
		try {
			const { data, error } = await findAllUsers();

			if (error) {
				console.error('Error feching data: ', error);
				throw new Error(error.message);
			}

			console.log(data);

			return res.json({
				success: true,
				data
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL SELECT query:', error);
			return res.status(SERVER_ERROR).send('Something went wrong');
		}
	};

	const storeUserMessage: RequestHandler = async (req, res) => {
		const valid = userMessageInputValidationSchema.safeParse(req.body);

		if (!valid.success) {
			console.log(valid.error.issues);

			const errors = valid.error.issues.map((error: z.core.$ZodIssue) => error.message);

			return res.status(BUSINESS_ERROR).json(errors);
		}

		try {
			const { data, error } = await createUser(valid.data);

			if (error) {
				console.error('Error inserting data:', error);

				return res.status(SERVER_ERROR).json({
					success: false,
					error: 'Error adding user'
				});
			}

			console.log('User added:', data);

			return res.status(CREATED).json({
				success: true,
				message: 'User added successfully',
				data
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL INSERT query:', error);

			return res.status(SERVER_ERROR).send('Something went wrong');
		}
	};

	const deleteUserMessage: RequestHandler = async (_req, res) => {
		try {
			const { data: lastUser, error: findLastUserError } = await findLastUser();

			if (findLastUserError) {
				console.log('Error finding last user:', findLastUserError);

				return res.status(SERVER_ERROR).json({
					success: false,
					error: 'Error finding last user'
				});
			}

			if (!lastUser) {
				return res.status(NOT_FOUND_ERROR).json({
					success: false,
					error: 'No user found'
				});
			}

			const { data: deletedUser, error: deleteError } = await deleteLastUser(lastUser);

			if (deleteError) {
				console.log('Error deleting user:', deleteError);

				return res.status(SERVER_ERROR).json({
					success: false,
					error: 'Error deleting user'
				});
			}

			if (!deletedUser) {
				return res.status(NOT_FOUND_ERROR).json({
					success: false,
					error: 'User was already deleted'
				});
			}

			console.log('User deleted:', lastUser);

			return res.json({
				success: true,
				message: 'Last user removed successfully',
				data: lastUser
			});
		} catch (error) {
			console.error('Error executing Supabase-PostgreSQL DELETE query:', error);

			return res.status(SERVER_ERROR).send('Something went wrong');
		}
	};

	return { indexUserMessages, storeUserMessage, deleteUserMessage };
}

module.exports = createSupabaseUserMessageController;

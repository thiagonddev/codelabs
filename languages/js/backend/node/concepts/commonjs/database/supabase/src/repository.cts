import type { Supabase } from '../../../../../shared/database/supabase/types';

import type {
	BaseUserValidation,
	UserMessageInput
} from '../../../../../shared/database/user.message.types';

const {
	supabase
}: { supabase: Supabase } = require('../../../../../shared/database/supabase/configs/db.ts');

function createSupabaseUserMessageRepository() {
	const findAuthors = async () => {
		try {
			const { success, data, error } = await supabase.from('authors').select('*');

			if (!success) throw error;

			return {
				success,
				data
			};
		} catch (error) {
			console.error('Error on findAuthors operation:', error);
			throw error;
		}
	};

	const findMessages = async () => {
		try {
			const { success, data, error } = await supabase.from('messages').select('*');

			if (!success) throw error;

			return {
				success: true,
				data
			};
		} catch (error) {
			console.error('Error on findMessages operation:', error);
			throw error;
		}
	};

	const findAuthorId = async (email: string) => {
		try {
			const { success, data, error } = await supabase
				.from('authors')
				.select('id')
				.eq('email', email)
				.maybeSingle();

			if (!success) throw error;

			return {
				success,
				data
			};
		} catch (error) {
			console.error('Error on findAuthorId operation:', error);
			throw error;
		}
	};

	const createAuthor = async ({ username, email }: BaseUserValidation) => {
		try {
			const { success, data, error } = await supabase
				.from('authors')
				.insert([{ username, email }])
				.select('id, username')
				.single();

			if (!success) throw error;

			return {
				success: true,
				data
			};
		} catch (error) {
			console.error('Error on createAuthor operation:', error);
			throw error;
		}
	};

	const createMessage = async ({ email, message }: UserMessageInput) => {
		try {
			const { data: author } = await findAuthorId(email);

			if (!author) {
				return {
					success: false,
					metadata: {
						operation: 'create_message',
						type: 'NOT_FOUND',
						metadata: 'No user was found'
					}
				};
			}

			const { success, data, error } = await supabase
				.from('messages')
				.insert({ author_id: author.id, message })
				.select('id')
				.single();

			if (!success) throw error;

			return {
				success,
				data
			};
		} catch (error) {
			console.error('Error on createMessage operation:', error);
			throw error;
		}
	};

	const deleteAuthorById = async (id: number) => {
		try {
			const { success, data, error } = await supabase
				.from('authors')
				.delete()
				.eq('id', id)
				.select('id, username, email')
				.maybeSingle();

			if (!success) throw error;

			return {
				success,
				data
			};
		} catch (error) {
			console.error('Error on deleteAuthorById operation:', error);
			throw error;
		}
	};

	const deleteMessageById = async (id: number) => {
		try {
			const { success, data, error } = await supabase
				.from('messages')
				.delete()
				.eq('id', id)
				.select('id, author_id, message')
				.maybeSingle();

			if (!success) throw error;

			return {
				success,
				data
			};
		} catch (error) {
			console.error('Error on deleteMessageById operation:', error);
			throw error;
		}
	};

	return {
		findAuthors,
		createAuthor,
		deleteAuthorById,
		findMessages,
		createMessage,
		deleteMessageById
	};
}

module.exports = createSupabaseUserMessageRepository;

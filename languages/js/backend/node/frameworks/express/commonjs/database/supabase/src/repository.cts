import type {
	BaseUserValidation,
	UserMessageInput
} from '../../../../../../shared/database/user.message.types';

const { supabase } = require('../../../../../../shared/database/supabase/configs/db.ts');

function createSupabaseUserMessageRepository() {
	const findAll = async (type: 'authors' | 'messages') => {
		if (type === 'authors') {
			try {
				const { success, data, error } = await supabase.from('authors').select('*');

				if (!success) throw error;

				return data;
			} catch (error) {
				console.error('Error on findAll authors operation:', error);
				throw error;
			}
		}

		try {
			const { success, data, error } = await supabase.from('messages').select('*');

			if (!success) throw error;

			return data;
		} catch (error) {
			console.error('Error on findAll messages operation:', error);
			throw error;
		}
	};

	const createAuthor = async ({ username, email }: BaseUserValidation) => {
		try {
			const { success, data, error } = await supabase
				.from('authors')
				.insert({ username, email })
				.select('id, username')
				.single();

			if (!success) throw error;

			return {
				success,
				data
			};
		} catch (error) {
			console.error('Error on createAuthor operation:', error);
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
				success: true,
				data
			};
		} catch (error) {
			console.error('Error on findAuthorId operation:', error);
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
						message: 'Author not found'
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

	const deleteById = async (type: 'authors' | 'messages', id: number) => {
		if (type === 'authors') {
			try {
				const { success, data, error } = await supabase
					.from(type)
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
				console.error('Error on deleteById author operation:', error);
				throw error;
			}
		}

		try {
			const { success, data, error } = await supabase
				.from(type)
				.delete()
				.eq('id', id)
				.select('id, message')
				.maybeSingle();

			if (!success) throw error;

			return {
				success,
				data
			};
		} catch (error) {
			console.error('Error on deleteById message operation:', error);
			throw error;
		}
	};

	return { findAll, createAuthor, findAuthorId, createMessage, deleteById };
}

module.exports = createSupabaseUserMessageRepository;

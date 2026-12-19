import type { Supabase } from '../../../../../../shared/database/supabase/types';

import type {
	UserMessage,
	UserMessageInput
} from '../../../../../../shared/database/user.message.types';

const { supabase } = require('../../../../../../shared/database/supabase/configs/db.ts');

function createUserMessageRepository() {
	const dbClient = supabase as Supabase;

	async function findAllUsers() {
		return await dbClient.from('supabase').select('id, username, email, message');
	}

	async function createUser(user: UserMessageInput) {
		return await dbClient
			.from('supabase')
			.insert([user])
			.select('id, username, email, message')
			.single();
	}

	async function findLastUser() {
		return await dbClient
			.from('supabase')
			.select('id, username, email, message')
			.order('id', { ascending: false })
			.limit(1)
			.maybeSingle();
	}

	async function deleteLastUser(lastUser: UserMessage) {
		return await dbClient
			.from('supabase')
			.delete()
			.eq('id', lastUser.id)
			.select('id, username, email, message')
			.maybeSingle();
	}

	return { findAllUsers, createUser, findLastUser, deleteLastUser };
}

module.exports = createUserMessageRepository;

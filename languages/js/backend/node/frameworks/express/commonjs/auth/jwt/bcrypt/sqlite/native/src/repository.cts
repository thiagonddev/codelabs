import type { DatabaseSync } from 'node:sqlite';

import type {
	AuthUserSchema,
	AuthRegisterUserValidation
} from '../../../../../../../../../shared/auth/types';

type UserLookup = 'registration' | 'authentication' | 'profile';

type UserLookupParams = {
	registration: { username: string; email: string };
	authentication: { username: string };
	profile: { id: number };
};

type UserLookupResult = {
	registration: { id: number } | undefined;
	authentication: { id: number; username: string; email: string; password: string } | undefined;
	profile: { id: number; username: string };
};

function createAuthUserRepository(db: DatabaseSync, { queries }: AuthUserSchema) {
	function createUser({ username, email, password }: AuthRegisterUserValidation) {
		return db.prepare(queries.userInsert).run({
			username,
			email,
			password
		});
	}

	function findUser<T extends UserLookup>(lookup: T, params: UserLookupParams[T]) {
		const query = {
			registration: queries.userRegisterMatch,
			authentication: queries.userLoginMatch,
			profile: queries.userPayload
		}[lookup];

		return db.prepare(query).get(params) as UserLookupResult[T] | undefined;
	}

	return {
		createUser,
		findUser
	};
}

module.exports = createAuthUserRepository;

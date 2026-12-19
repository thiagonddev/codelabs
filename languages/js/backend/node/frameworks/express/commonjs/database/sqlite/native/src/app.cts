import type { DatabaseSync } from 'node:sqlite';

import type Express from 'express';
import type CORS from 'cors';
import type Helmet from 'helmet';

import type { UserMessageSchema } from '../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.types';

const express = require('express') as typeof Express;
const cors = require('cors') as typeof CORS;
const helmet = require('helmet') as typeof Helmet;

const createUserMessageRoutes = require('./routes.cjs');

function createApp(db: DatabaseSync, schema: UserMessageSchema) {
	const app = express();

	app.use(express.json());
	app.use(cors());
	app.use(helmet());

	app.use('/', createUserMessageRoutes(db, schema));

	return app;
}

export = createApp;

import type Express from 'express';
import type CORS from 'cors';
import type Helmet from 'helmet';

const express = require('express') as typeof Express;
const cors = require('cors') as typeof CORS;
const helmet = require('helmet') as typeof Helmet;

const createSupabaseUserMessageRoutes = require('./routes.cjs');

function createApp() {
	const app = express();

	app.use(express.json());
	app.use(cors());
	app.use(helmet());

	app.use('/', createSupabaseUserMessageRoutes());

	return app;
}

export = createApp;

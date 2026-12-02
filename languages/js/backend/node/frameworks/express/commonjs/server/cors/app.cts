import type Express from 'express';
import type CORS from 'cors';
import type Helmet from 'helmet';

const express = require('express') as typeof Express;
const cors = require('cors') as typeof CORS;
const helmet = require('helmet') as typeof Helmet;

const app = express();

app.use(cors({ preflightContinue: true }));
app.use(helmet());

app.all('/{*splat}', (_req, res) => {
	res.send('Hello, World!\n');
});

module.exports = app;

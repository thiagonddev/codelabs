import type Express from 'express';
import type CORS from 'cors';
import type Helmet from 'helmet';

const express = require('express') as typeof Express;
const cors = require('cors') as typeof CORS;
const helmet = require('helmet') as typeof Helmet;

const app = express();

app.use(cors());
app.use(helmet());

app.get('/', (_req, res) => {
	return res.send('Welcome! My name is Thiago.');
});

app.get('/about', (_req, res) => {
	return res.send(
		"I'm a software engineer with a passion for building scalable and efficient applications. I enjoy working with modern technologies and continuously learning new skills."
	);
});

app.get('/contact', (_req, res) => {
	return res.send('You can reach me at thiagond360@gmail.com');
});

export = app;

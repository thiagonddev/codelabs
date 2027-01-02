import type HTTP from 'node:http';

import type Statuses from '../../../../../shared/types';

const http = require('node:http') as typeof HTTP;

const { VALID_PORT } = require('../../../../../shared/server/port.ts');

const { StatusCodes } = require('../../../../../shared/types.ts') as typeof Statuses;

const createSupabaseUserMessageRoutes = require('./routes.cjs');

const server = http.createServer(async (req, res) => {
	const { SERVER_ERROR } = StatusCodes;

	try {
		return await createSupabaseUserMessageRoutes(req, res);
	} catch (error) {
		console.error('Error on createRoutes operation:', error);

		res.writeHead(SERVER_ERROR, {
			'Content-Type': 'application/json'
		});

		res.end(
			JSON.stringify({
				success: false,
				metadata: {
					operation: 'create_routes',
					type: 'SERVER_ERROR',
					message: 'Something wrong happened'
				}
			})
		);
	}
});

server.listen(VALID_PORT, () => {
	console.log(`Server is running on port ${VALID_PORT}`);
});

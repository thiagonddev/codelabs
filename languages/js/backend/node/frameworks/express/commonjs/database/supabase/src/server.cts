const { startServer } = require('../../../../../../shared/server/express/boot.ts');

const createApp = require('./app.cts');

const app = createApp();

startServer(app);

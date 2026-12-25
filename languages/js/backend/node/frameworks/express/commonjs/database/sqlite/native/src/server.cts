const { initDatabase } = require('../../../../../../../shared/database/sqlite/configs/boot.ts');

const { startServer } = require('../../../../../../../shared/server/express/boot.ts');

const {
	DBUserMessageSchema
} = require('../../../../../../../shared/database/sqlite/configs/schema/user.message.schema.ts');

const createApp = require('./app.cts');

const bootDB = initDatabase(DBUserMessageSchema);

if (!bootDB.success) {
	throw new Error("Database couldn't be initialized", { cause: bootDB.error });
}

const { db, schema, foreignKeys } = bootDB;

db.exec(foreignKeys);

const app = createApp(db, schema);

startServer(app);

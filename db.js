const mongoose = require('mongoose');
const dotenv = require('dotenv')
const logger = require("./logger/index")

dotenv.config();

module.exports = async function connection() {
    try {
        if (!process.env.DATABASE_URL) {
            logger.log({ level: 'error', message: 'DATABASE_URL is not set in environment' });
            console.error('DATABASE_URL is not set in environment');
            process.exit(1);
        }

        const connectionParams = {
            useNewUrlParser: true,
            useCreateIndex: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
        };

        try {
            await mongoose.connect(process.env.DATABASE_URL, connectionParams);
            logger.log({ level: 'info', message: `database connected` });
        } catch (err) {
            logger.log({ level: 'error', message: `database connection failed: ${err.message}` });
            console.error('Database connection failed:', err);
            process.exit(1);
        }
    } catch (error) {
        console.error('Unexpected error in DB connection module:', error);
        process.exit(1);
    }
};

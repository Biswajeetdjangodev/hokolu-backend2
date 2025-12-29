const mongoose = require('mongoose');
const dotenv = require('dotenv')
const logger = require("./logger/index")

dotenv.config();

module.exports = async function connection() {
    try {
        const connectionParams = {
            useNewUrlParser: true,
            useCreateIndex: true,
            useUnifiedTopology: true,
        };
        await mongoose.connect(process.env.DATABASE_URL, connectionParams);

        logger.log({
            level: 'info',
            message: `database connected`
          });

    } catch (error) {
        console.log(error);
    }
};

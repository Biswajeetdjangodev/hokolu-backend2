const developmentLogger = require("./developmentLogger");
const productionLogger = require("./productionLogger");
const dotenv = require('dotenv')
dotenv.config();

let logger = null;

if (process.env.NODE_ENV === 'development') {
    logger = developmentLogger();
}

if (process.env.NODE_ENV === 'production') {
    logger = productionLogger();
}



module.exports = logger;

/*
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
  silly: 6
};
*/
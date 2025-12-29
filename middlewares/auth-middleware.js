const jwt = require('jsonwebtoken');
const UserModel = require('../models/user');
const logger = require("../logger/index")


var checkUserAuth = async (req, res, next) => {
  let token
  const { authorization } = req.headers
  if (authorization && authorization.startsWith('Bearer')) {
    try {

      logger.log({
        level: 'info',
        message: `auth called`
      });

      // Get Token from header
      token = authorization.split(' ')[1]

      // Verify Token
      const { id } = jwt.verify(token, process.env.JWT_SECRET_KEY)

      // Get User from Token
      req.user = await UserModel.findById(id).select('-password')

      logger.log({
        level: 'info',
        message: `auth verfied`
      });

      next()
    } catch (error) {
      logger.log({
        level: 'error',
        message: `auth middleware catch block`
      });
      res.status(401).send({ "status": "failed", "message": "Unauthorized User" })
    }
  }
  if (!token) {
    res.status(401).send({ "status": "failed", "message": "Unauthorized User, No Token" })
  }
}

module.exports = checkUserAuth
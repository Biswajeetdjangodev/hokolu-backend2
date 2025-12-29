const jwt = require('jsonwebtoken');
const express = require('express');
const User = require('../models/user');
const bcrypt = require('bcrypt');
const router = express.Router();
const auth = require("../middlewares/auth-middleware");
const logger = require("../logger/index");
const transport = require("../config/emailConfig");


router.post('/register', async (req, res) => {

  logger.log({
    level: 'info',
    message: `register user api called`
  });

  const { user_email, user_password } = req.body;

  let user = await User.findOne({ user_email });
  if (user) {
    return res.status(400).send({
      success: 0,
      message: "email id already exist"
    });
  }

  try {
    user = new User(req.body);
    user.user_password = await bcrypt.hash(user_password, 8);

    await user.save();
    res.status(201).send({
      success: 1,
      message: "account created"
    });
  } catch (e) {
    logger.log({
      level: 'info',
      message: `register user api got error`
    });
    res.status(500).send('Something went wrong. Try again later.');
  }
});

router.post('/login', async (req, res) => {
  const userData = req.body.userData;
  try {
    logger.log({
      level: 'info',
      message: `login api called`
    });

    const user = await User.findOne({ user_email: userData.user_email });
    if (!user) {
      return res.status(200).send({
        success:0,
        message:"user email not found"
      });
    }

    const isMatch = await bcrypt.compare(
      userData.user_password,
      user.user_password
    );

    if (!isMatch) {
      return res.status(200).send({
        success:0,
      message : 'Invalid credentials.'
    });
    }
    const { user_password, ...rest } = user.toObject();

    let jwtSecretKey = process.env.JWT_SECRET_KEY;
    const object = {
      id: user._id
    }
    const token = jwt.sign(object, jwtSecretKey);

    return res.send({
      success:1,
      token
    });
  } catch (error) {
    console.log("🚀 ~ file: user.js:86 ~ router.post ~ error", error)
    logger.log({
      level: 'info',
      message: `login api got error`
    });
    return res.status(500).send('Something went wrong. Try again later.');
  }
});

router.post('/testAuth', auth, (req, res) => {

  logger.log({
    level: 'info',
    message: `test auth route called`
  });

  res.send({
    success: 1,
    message: "valid auth"
  })
})

router.post('/forgotPassword', async (req, res) => {
  try {

    logger.log({
      level: 'info',
      message: `forgotPassword api called`
    });
    const { user_email } = req.body;

    if (!user_email) {
      res.send({
        success: 0,
        message: "provide all fields"
      })
    }

    const newOTP = Math.floor(1000 + Math.random() * 9000);

    const message = {
      from: "raja.chauhan271997@gmail.com",
      to: "raja.chauhan271997@gmail.com",
      subject: "Message title",
      text: "Plaintext version of the message",
      html: "<p>HTML version of the message</p>"
    };

    // transport.sendMail(message, function(err) {
    //   if (err) {
    //     // check if htmlstream is still open and close it to clean up
    //   }
    // });

    // add twillo like service for sending emails

    // set the otp in database for compareing in future
    try {
      var setStatus = await User.findOneAndUpdate(
        { user_email: user_email },
        {
          $set:
            { otp: newOTP }
        }
      ).lean()

      res.send({
        success: 1,
        message: "otp is send to your email id"
      })


    } catch (e) {
      res.status(500).send('Something went wrong. Try again later.');
    }

  }
  catch (error) {
    logger.log({
      level: 'error',
      message: `forgot password api called got error`
    });
  }
})

router.post('/verifyOTP', async (req, res) => {
  try {

    logger.log({
      level: 'info',
      message: `verify otp api called`
    });

    const { user_email, otp, newPassword } = req.body;

    if (!user_email || !otp || !newPassword) {
      res.send({
        success: 0,
        message: "provide all fields"
      })
    }

    const user = await User.findOne({ user_email: req.body.user_email });

    if (!user) {
      res.send({
        success: 0,
        message: "no user found with given email id"
      })
    }

    if (user.otp == otp) {
      const newHashPassword = await bcrypt.hash(newPassword, 8);

      try {
        var setStatus = await User.findOneAndUpdate(
          { user_email: user_email },
          {
            $set:
              { user_password: newHashPassword }
          }
        ).lean()

        res.send({
          success: 1,
          message: "password is updated"
        })


      } catch (e) {
        res.status(500).send('Something went wrong. Try again later.');
      }

    } else {
      res.send({
        success: 0,
        message: "wrong otp"
      })
    }


  } catch (error) {
    logger.log({
      level: "error",
      message: "error while verify otp"
    })
  }
})


module.exports = router;

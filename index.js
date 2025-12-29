const path = require('path');
const express = require('express');
const mongoose = require("mongoose");
const cors = require('cors')
const dotenv = require('dotenv')
const fileUpload = require("express-fileupload")
const userRouter = require('./routers/user');
const logger = require("./logger/index")
const upload = require("./routers/upload");
const profiles = require("./routers/profiles")
const description = require("./routers/descriptions");

const connection = require("./db");


// Set up Global configuration access
dotenv.config();

connection();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors())
app.use(express.static(path.join(__dirname, '..', 'build')));
app.use(express.json());
app.use(userRouter);
app.use("/profile", profiles)
app.use("/description", description)

// enable files upload
app.use(
  fileUpload({
    useTempFiles: false,
    debug: true,
  })
  );
app.use("/file", upload);

app.get("/imageview", (req, res) => {
  const { fileName } = req.query;
  if (!fileName) {
    return res.status(400).send({ success: 0, message: "fileName is required" });
  }
  const endpoint = String(process.env.IMAGEKIT_URL_ENDPOINT || "").replace(/\/$/, "");
  const url = `${endpoint}/uploads/${fileName}`;
  return res.redirect(302, url);
});


app.listen(PORT, () => {
  logger.log({
    level: 'info',
    message: `server is started on port ${PORT}`
  });

  logger.log({
    level: 'info',
    message: `logger type ${process.env.NODE_ENV}`
  });
});

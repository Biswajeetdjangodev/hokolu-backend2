const express = require("express");
const router = express.Router();
const dotenv = require('dotenv')
const logger = require("../logger/index")
const imagekit = require("../config/imagekit");

// Set up Global configuration access
dotenv.config();


router.post(
  "/uploadSingleFile",
  async (req, res) => {
    try {
      if (!req.files) {
        console.log("🚀 ~ file: upload.js:25 ~ req.files", req)
        throw new Error("Please Attach File In Request");
      }

      //Use the name of the input field (i.e. "file") to retrieve the uploaded file
      let file = req.files.file;
      let fileType = Date.now();
      let fileName = `anyname_${fileType}.jpg`;

      // Upload directly to ImageKit
      const uploadResult = await imagekit.upload({
        file: file.data, // file buffer
        fileName: fileName,
        folder: "/uploads/",
      });

      //send response
      return res.send({
        success: 1,
        message: "File is uploaded",
        data: [
          {
            name: uploadResult.name,
            mimetype: file.mimetype,
            size: file.size,
            url: uploadResult.url,
            fileId: uploadResult.fileId,
          },
        ],
      });
    } catch (error) {
      return res.send({
        success: 0,
        data: [],
        message: error.message,
      });
    }
  }
);

router.post(
  "/getSingleFile",
  async (req, res) => {
    try {
      // Images are now served directly from ImageKit
      // This endpoint can return the ImageKit URL if needed
      // or redirect to the ImageKit URL
      return res.send({
        success: 0,
        data: [],
        message: "Images are now served directly from ImageKit. Use the URL returned from upload endpoint.",
      });
    } catch (error) {
      return res.send({
        success: 0,
        data: [],
        message: error.message,
      });
    }
  }
);


router.post(
  "/deleteSingleFile",
  async (req, res) => {
    try {
      const { fileId } = req.body;

      if (!fileId) {
        return res.send({
          success: 0,
          data: [],
          message: "fileId is required",
        });
      }

      // Delete file from ImageKit
      await imagekit.deleteFile(fileId);

      return res.send({
        success: 1,
        data: [],
        message: "file deleted",
      });

    } catch (error) {
      return res.send({
        success: 0,
        data: [],
        message: error.message,
      });
    }
  }
);

router.post("/upload", async (req, res) => {
  try {
    logger.log({
      level: 'info',
      message: `image upload api called`
    });

    if (!req.files || !req.files.file) {
      return res.send({
        success: 0,
        message: "you must select a file."
      });
    }

    const file = req.files.file;
    const fileName = `${Date.now()}-${file.name}`;

    // Upload directly to ImageKit
    const uploadResult = await imagekit.upload({
      file: file.data, // file buffer
      fileName: fileName,
      folder: "/uploads/",
    });

    logger.log({
      level: 'info',
      message: `image uploaded to ImageKit: ${uploadResult.url}`
    });

    return res.send({
      success: 1,
      url: uploadResult.url,
      fileId: uploadResult.fileId,
      name: uploadResult.name,
    });
  } catch (error) {
    logger.log({
      level: 'error',
      message: `image upload error: ${error.message}`
    });
    return res.send({
      success: 0,
      message: error.message
    });
  }
});


module.exports = router;

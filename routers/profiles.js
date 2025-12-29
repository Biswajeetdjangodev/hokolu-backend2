const express = require("express");
const router = express.Router();
const profileModel = require("../models/profiles");
const auth = require("../middlewares/auth-middleware");
const logger = require("../logger/index");
const imagekit = require("../config/imagekit");

router.post("/test", async (req, res) => {
  logger.log({
    level: "info",
    message: `profile test route called`,
  });

  res.send("profile route working fine");
});

router.post("/getAllProfile", async (req, res) => {
  console.log("fff :");
  try {
    logger.log({
      level: "info",
      message: `get all profile api called -> profile id ${req.body.profileId}`,
    });

    const findProfile = await profileModel.find({ isDeleted: 0 });

    res.send({
      success: 1,
      message: "find profile done",
      data: findProfile == null ? [] : findProfile,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get all profile api got error -> profile id ${req.body.profileId}`,
    });

    res.send({
      success: 0,
      message: "failed to find user profile",
    });
  }
});

router.post("/getAllProfileForSitemap", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get all profile api called -> profile id`,
    });

    let callGirlsfinalArr=[];
    let escortsfinalArr=[];

    const findCity = await profileModel.distinct("general.city");
    for (let city = 0; city < findCity.length; city++) {
      let isExist = await profileModel.find({ isDeleted: 0, roleType:'call-girls', "general.city":findCity[city]});
      if(isExist!=''){
        for (let index = 0; index < isExist.length; index++) {
          // console.log('isExist :',isExist[index]);
          if(index==0){
            callGirlsfinalArr.push(`${process.env.FRONTED_BASE_URL}/call-girls/${isExist[index].general.city}`);  
          }
          callGirlsfinalArr.push(`${process.env.FRONTED_BASE_URL}/call-girls/${isExist[index].general.city}/${isExist[index].general.locality}`);
        }
      }
    }
    for (let city = 0; city < findCity.length; city++) {
      let isExist = await profileModel.find({ isDeleted: 0, roleType:'escorts', "general.city":findCity[city]});
      if(isExist!=''){
        for (let index = 0; index < isExist.length; index++) {
          // console.log('isExist :',isExist[index]);
          if(index==0){
            escortsfinalArr.push(`${process.env.FRONTED_BASE_URL}/escorts/${isExist[index].general.city}`);  
          }
          escortsfinalArr.push(`${process.env.FRONTED_BASE_URL}/escorts/${isExist[index].general.city}/${isExist[index].general.locality}`);
        }
      }
    }

    function onlyUnique(value, index, self) {
      return self.indexOf(value) === index;
    }
    
    var callGirlsunique = callGirlsfinalArr.filter(onlyUnique);
    var escortsunique = escortsfinalArr.filter(onlyUnique);

    res.send({
      success: 1,
      message: "find profile done",
      callGirlsunique,
      escortsunique
    });

    // res.send({
    //   success: 1,
    //   message: "find profile done",
    //   callGirlsData: findProfileCallGirls == null ? [] : findProfileCallGirls,
    //   escortsData: findProfileEscorts == null ? [] : findProfileEscorts,
    // });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get all profile api got error -> profile id`,
    });

    res.send({
      success: 0,
      message: "failed to find user profile",
    });
  }
});

router.post("/addNewProfile", auth, async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `add new profile called`,
    });

    const reqBody = req.body;
    // get cound
    // const count = await profileModel.count({});
    const count = Math.floor(1000 + Math.random() * 9000);
    reqBody.profileId = reqBody.roleType + "-" + count;
    try {
      if (Array.isArray(reqBody.images) && reqBody.images.length > 0) {
        const endpoint = (process.env.IMAGEKIT_URL_ENDPOINT || "")
          .replace(/[`'"]/g, "")
          .trim()
          .replace(/\/+$/, "");
        reqBody.images = reqBody.images.map((img) => {
          if (typeof img === "string" && img.startsWith("http")) return img;
          const name = String(img).replace(/^\/+/, "");
          return `${endpoint}/uploads/${name}`;
        });
      }
      const profile = new profileModel(reqBody);

      await profile.save();
      res.status(201).send({
        success: 1,
        message: "created",
      });
    } catch (e) {
      console.log("🚀 ~ file: user.js:22 ~ router.post ~ e", e);
      res.status(500).send("Something went wrong. Try again later.");
    }
  } catch (error) {
    logger.log({
      level: "error",
      message: `add new profile got error`,
    });

    res.send({
      success: 0,
      mesage: "error while add new profile",
    });
  }
});

router.post("/updateProfile", auth, async (req, res) => {
  try {
    const reqBody = req.body;
    let split;

    logger.log({
      level: "info",
      message: `update profile api called`,
    });

    try {
      const updateProfile = await profileModel.updateOne(
        { profileId: reqBody.profileId, isDeleted: 0 },
        {
          $set: { isDeleted: 1 },
        }
      );

      split = reqBody.profileId.split("-");
      split = split[split.length - 1];
      reqBody.profileId = reqBody.roleType + "-" + split;

      if (Array.isArray(reqBody.images) && reqBody.images.length > 0) {
        const endpoint = (process.env.IMAGEKIT_URL_ENDPOINT || "")
          .replace(/[`'"]/g, "")
          .trim()
          .replace(/\/+$/, "");
        reqBody.images = reqBody.images.map((img) => {
          if (typeof img === "string" && img.startsWith("http")) return img;
          const name = String(img).replace(/^\/+/, "");
          return `${endpoint}/uploads/${name}`;
        });
      }
      const profile = new profileModel(reqBody);

      await profile.save();

      res.status(201).send({
        success: 1,
        message: "updated",
      });
    } catch (e) {
      console.log("🚀 ~ file: user.js:22 ~ router.post ~ e", e);
      res.status(500).send("Something went wrong. Try again later.");
    }
  } catch (error) {
    logger.log({
      level: "error",
      message: `update profile api got error`,
    });

    res.send({
      success: 0,
      mesage: "error while add new profile",
    });
  }
});

router.post("/deleteProfile", auth, async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `delete profile api called`,
    });

    const { profileId } = req.body;
    const updateProfile = await profileModel.updateMany(
      { profileId: profileId },
      {
        $set: { isDeleted: 1 },
      }
    );

    res.send({
      success: 1,
      message: "deleted profile",
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `delete profile api got error`,
    });

    res.send({
      success: 0,
      message: "failed to delete user profile",
    });
  }
});

router.post("/deleteProfileImage", auth, async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `delete profile image api called`,
    });

    const { profileId, imageUrl: rawUrl, fileId, imageName } = req.body;
    let imageUrl = rawUrl;
    if (!imageUrl && imageName) {
      const endpoint = (process.env.IMAGEKIT_URL_ENDPOINT || "")
        .replace(/[`'"]/g, "")
        .trim()
        .replace(/\/+$/, "");
      const name = String(imageName).replace(/^\/+/, "");
      imageUrl = `${endpoint}/uploads/${name}`;
    }

    if (!profileId || !imageUrl) {
      return res.send({
        success: 0,
        message: "profileId and imageUrl are required",
        data: [],
      });
    }

    const updateResult = await profileModel.updateOne(
      { profileId: profileId, isDeleted: 0 },
      { $pull: { images: imageUrl } }
    );

    if (fileId) {
      try {
        await imagekit.deleteFile(fileId);
        logger.log({
          level: "info",
          message: `imagekit file deleted for profileId ${profileId}`,
        });
      } catch (ikErr) {
        logger.log({
          level: "error",
          message: `imagekit delete failed: ${ikErr.message}`,
        });
      }
    }

    return res.send({
      success: 1,
      message: "image removed from profile",
      data: updateResult,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `delete profile image api got error`,
    });
    return res.send({
      success: 0,
      message: "failed to delete profile image",
      data: [],
    });
  }
});

router.post("/getSingleProfile", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get single profile api called -> profile id ${req.body.profileId}`,
    });

    const { profileId } = req.body;
    const findProfile = await profileModel.findOne({ profileId: profileId, isDeleted: 0 });

    if (findProfile) {
      let currentView = findProfile.general.views;
      currentView = currentView + 1;

      const updateProfile = await profileModel.updateOne(
        { profileId: profileId, isDeleted: 0 },
        {
          $set: { "general.views": currentView },
        }
      );
      res.send({
        success: 1,
        message: "find profile done",
        data: findProfile,
      });
    } else {
      res.send({
        success: 0,
        message: "profile not found",
        data: [],
      });
    }
  } catch (error) {
    console.log("🚀 ~ file: profiles.js:155 ~ router.post ~ error", error);

    logger.log({
      level: "error",
      message: `get single profile api got error -> profile id ${req.body.profileId}`,
    });

    res.send({
      success: 0,
      message: "failed to find user profile",
    });
  }
});

router.post("/getState", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get state api called`,
    });

    const findState = await profileModel.distinct("general.state");

    res.send({
      success: 1,
      message: "find state done",
      data: findState == null ? [] : findState,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get state api got error`,
    });

    res.send({
      success: 0,
      message: "failed to find state ",
    });
  }
});

router.post("/getCity", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get city api called`,
    });

    const findCity = await profileModel.distinct("general.city");

    res.send({
      success: 1,
      message: "find city done",
      data: findCity == null ? [] : findCity,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get city api got error`,
    });

    res.send({
      success: 0,
      message: "failed to find city ",
    });
  }
});



router.post("/getStateCity", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get state wise city api called`,
    });

    const findCity = await profileModel.find(
      { "general.state": req.body.state, isDeleted: 0 },
      { "general.city": 1 }
    );

    let allCityArray = [];
    let uniqueData;
    if (findCity.length > 0) {
      for (let i = 0; i < findCity.length; i++) {
        allCityArray.push(findCity[i].general.city);
      }

      uniqueData = allCityArray.filter((item, index) => allCityArray.indexOf(item) === index);
    }

    res.send({
      success: 1,
      message: "find city done",
      data: uniqueData == null ? [] : uniqueData,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get state wise city api got error`,
    });

    res.send({
      success: 0,
      message: "failed to find city ",
    });
  }
});

router.post("/getCityLocality", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get city locality api called`,
    });

    const findlocality = await profileModel.find(
      { "general.city": req.body.city, isDeleted: 0 },
      { "general.locality": 1 }
    );

    let allLocalityArray = [];
    let uniqueData;
    if (findlocality.length > 0) {
      for (let i = 0; i < findlocality.length; i++) {
        allLocalityArray.push(findlocality[i].general.locality);
      }

      uniqueData = allLocalityArray.filter(
        (item, index) => allLocalityArray.indexOf(item) === index
      );
    }

    res.send({
      success: 1,
      message: "find city done",
      data: uniqueData == undefined ? [] : uniqueData,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get city locality got error`,
    });

    res.send({
      success: 0,
      message: "failed to find city ",
    });
  }
});

router.post("/getNearByInState", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get near by in state api called`,
    });

    const findState = await profileModel.find({ "general.state": req.body.state, isDeleted: 0 });
    res.send({
      success: 1,
      message: "find nearbuy done",
      data: findState == null ? [] : findState,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get near by in state api got error`,
    });

    res.send({
      success: 0,
      message: "failed find nearbuy done",
    });
  }
});

router.post("/getNearByCity", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get near by in city api called`,
    });
    let filter;
    console.log("req.body.locality ;", req.body.locality);
    if (req.body.locality!='' && req.body.locality!=undefined) {
      filter = {
        "general.locality": req.body.locality,
        "general.city": req.body.city,
        roleType: req.body.roleType,
        isDeleted: 0,
      };
    } else {
      filter = {
        "general.city": req.body.city,
        roleType: req.body.roleType,
        isDeleted: 0,
      };
    }
    const findCity = await profileModel.find(filter).skip(0).limit(15);
    console.log('getNearByCity filter :',filter);
    const cityCount = await profileModel.find(filter).count();

    if (findCity == "") {
      return res.send({
        success: 0,
        message: "find near buy done",
        data: findCity == null ? [] : findCity,
        count: cityCount,
      });
    } else {
      return res.send({
        success: 1,
        message: "find near buy done",
        data: findCity == null ? [] : findCity,
        count: cityCount,
      });
    }
  } catch (error) {
    logger.log({
      level: "error",
      message: `get near by in state api got error`,
    });

    res.send({
      success: 0,
      message: "failed find nearbuy done",
    });
  }
});

router.post("/getSimilarProfileCity", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get near by in city api called`,
    });
    console.log("fff :", {
      "general.city": req.body.city,
      roleType: req.body.roleType,
      isDeleted: 0,
    });
    const findCity = await profileModel.find({
      "general.city": req.body.city,
      roleType: req.body.roleType,
      isDeleted: 0,
    });

    if (findCity == "") {
      return res.send({
        success: 0,
        message: "find near buy done",
        data: findCity == null ? [] : findCity,
      });
    } else {
      return res.send({
        success: 1,
        message: "find near buy done",
        data: findCity == null ? [] : findCity,
      });
    }
  } catch (error) {
    logger.log({
      level: "error",
      message: `get near by in state api got error`,
    });

    res.send({
      success: 0,
      message: "failed find nearbuy done",
    });
  }
});

router.post("/getNearByCityPagination", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get near by in city api pagination called`,
    });
    let pageNo = req.body.page;
    let skip;
    if (pageNo == 1) {
      skip = 0;
    } else {
      skip = 15 * (pageNo - 1);
    }

    console.log('skip :',skip);

    const findCity = await profileModel
      .find({
        "general.city": req.body.city,
        roleType: req.body.roleType,
        isDeleted: 0,
      })
      .skip(skip)
      .limit(15);

    console.log("findcity: ", findCity);

    res.send({
      success: 1,
      message: "find near buy done",
      data: findCity == null ? [] : findCity,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get near by in state api got error`,
    });

    res.send({
      success: 0,
      message: "failed find nearbuy done",
    });
  }
});

router.post("/filterProfiles", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `get profile by filter api called`,
    });

    const reqBody = req.body;
    let findQuery = {};
    let sortBy = { profileId: -1 };

    if (reqBody.roleType && reqBody.roleType != "") {
      findQuery.roleType = reqBody.roleType;
    }

    if (reqBody.state && reqBody.state != "") {
      findQuery["general.state"] = reqBody.state;
    }

    if (reqBody.city && reqBody.city != "") {
      findQuery["general.city"] = reqBody.city;
    }

    if (reqBody.locality && reqBody.locality != "") {
      findQuery["general.locality"] = reqBody.locality;
    }

    if (reqBody.gender && reqBody.gender != "") {
      findQuery["general.gender"] = reqBody.gender;
    }

    if (reqBody.ageMin && reqBody.ageMin != "" && reqBody.ageMax && reqBody.ageMax != "") {
      findQuery["general.age"] = { $gte: reqBody.ageMin, $lte: reqBody.ageMax };
    }

    if (reqBody.lookingFor && reqBody.lookingFor != "") {
      findQuery.description = { $regex: reqBody.lookingFor };
    }

    if (reqBody.sortBy && reqBody.sortBy != "") {
      if (reqBody.sortBy == "new") {
        sortBy = { profileId: -1 };
      } else if (reqBody.sortBy == "old") {
        sortBy = { profileId: 1 };
      } else {
        sortBy = { "general.views": -1 };
      }
    }

    findQuery.isDeleted = 0;

    console.log("🚀 ~ file: profiles.js:207 ~ router.post ~ findQuery", findQuery);
    const filteredData = await profileModel.find(findQuery).skip(0).limit(15).sort(sortBy).lean();
    const filterCount = await profileModel.find(findQuery).count();

    res.send({
      success: 1,
      data: filteredData,
      count: filterCount,
      message: "found data",
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `get profile by filter api got error`,
    });
    res.send({
      success: 0,
      message: "failed to get filtered data",
    });
  }
});

router.post("/getStateCount", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `getStateCount api called`,
    });

    const findState = await profileModel.distinct("general.state");
    let finalData = [];
    let finalData2 = [];

    if (findState.length > 0) {
      for (let i = 0; i < findState.length; i++) {
        let singleState = findState[i];
        let singleStateData = await profileModel
          .find({ "general.state": singleState, roleType: "escorts" })
          .lean();
        let singleStateData2 = await profileModel
          .find({ "general.state": singleState, roleType: "call-girls" })
          .lean();

        let countData = {
          escort_stateName: singleState,
          escort_count: singleStateData.length,
        };

        let countData2 = {
          callgirl_stateName: singleState,
          callgirl_count: singleStateData2.length,
        };

        finalData.push(countData);
        finalData2.push(countData2);
      }
    }

    res.send({
      success: 1,
      message: "count done",
      escortData: finalData,
      callgirldata: finalData2,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `getStateCount api got error`,
    });

    res.send({
      success: 0,
      message: "failed to getStateCount data",
    });
  }
});

router.post("/getCityCount", async (req, res) => {
  try {
    logger.log({
      level: "info",
      message: `getCityCount api called`,
    });

    const findCity = await profileModel.distinct("general.city");
    let finalData = [];
    let finalData2 = [];

    if (findCity.length > 0) {
      for (let i = 0; i < findCity.length; i++) {
        let singleState = findCity[i];
        console.log("ffff :", { "general.city": singleState, roleType: "escorts" });
        let singleStateData = await profileModel
          .find({ "general.city": singleState, roleType: "escorts", isDeleted: 0 })
          .lean();
        let singleStateData2 = await profileModel
          .find({ "general.city": singleState, roleType: "call-girls", isDeleted: 0 })
          .lean();

        let countData = {
          escort_cityName: singleState,
          escort_count: singleStateData.length,
        };

        let countData2 = {
          callgirl_cityName: singleState,
          callgirl_count: singleStateData2.length,
        };

        finalData.push(countData);
        finalData2.push(countData2);
      }
    }

    res.send({
      success: 1,
      message: "count done",
      escortData: finalData,
      callgirldata: finalData2,
    });
  } catch (error) {
    logger.log({
      level: "error",
      message: `getCityCount api got error`,
    });

    res.send({
      success: 0,
      message: "failed to getCityCount data",
    });
  }
});

module.exports = router;

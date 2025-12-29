const express = require('express');
const Description = require('../models/descrption');
const router = express.Router();
const auth = require("../middlewares/auth-middleware");
const logger = require("../logger/index");


router.post("/addDescription", auth, async (req, res) => {
    try {
        logger.log({
            level: 'info',
            message: `addDescription api called`
        });

        const reqBody = req.body;

        //   delete old one
        const find = { type: reqBody.type }
        await Description.deleteMany(find)

        
        const payload = {
            type: reqBody.type,
            description: reqBody.description,
            contentid : Math.floor(Math.random() * 100),
            seotitle: reqBody.seotitle,
            seodescription: reqBody.seodescription,
            honetag: reqBody.hOneTag
        }
        if (reqBody.descriptiontop) {
            payload.descriptiontop = reqBody.descriptiontop
        }
        if (reqBody.descriptionbottom) {
            payload.descriptionbottom = reqBody.descriptionbottom
        }

        const saveindb = await Description.insertMany(payload);

        res.status(201).send({
            success: 1,
            message: "descripton updated"
        });


    } catch (error) {
        logger.log({
            level: 'info',
            message: `addDescription api got error`
        });
        res.status(500).send('Something went wrong. Try again later.');
    }
})

router.post("/getDescription", async (req, res) => {
    try {
        logger.log({
            level: 'info',
            message: `getHomePageDescription api called`
        });

        //   delete old one
        // const find = { type: "homepage" }
        const data =  await Description.find({})
        const normalized = (data || []).map(d => {
            const obj = d.toObject ? d.toObject() : d
            if (!obj.descriptiontop && obj.description) {
                obj.descriptiontop = obj.description
            }
            return obj
        })

      

        res.status(200).send({
            success: 1,
            data: normalized,
            message: "descripton fecth"
        });


    } catch (error) {
        logger.log({
            level: 'info',
            message: `addHomePageDescription api got error`
        });
        res.status(500).send('Something went wrong. Try again later.');
    }
})

router.post("/editDescription", async (req, res) => {
    try {
        logger.log({
            level: 'info',
            message: `editDescription api called`
        });


        let reqBody = req.body.contentid;
        reqBody = Number(reqBody);
        //   delete old one
        const find = { contentid: reqBody }
        const data =  await Description.find(find)

      

        res.status(200).send({
            success: 1,
            data,
            message: "descripton fecth"
        });


    } catch (error) {
        logger.log({
            level: 'info',
            message: `addHomePageDescription api got error`
        });
        res.status(500).send('Something went wrong. Try again later.');
    }
})

// router.post("/addSinglePageDescription", auth, async (req, res) => {
//     try {
//         logger.log({
//             level: 'info',
//             message: `addSinglePageDescription api called`
//         });

//         //   delete old one
//         const find = { type: "singlepage" }
//         await Description.deleteMany(find)

//         const reqBody = req.body;
//         const payload = {
//             type: "singlepage",
//             topDescription: reqBody.topDescription,
//             bottomDescription: reqBody.bottomDescription,
//         }

//         const saveindb = await Description.insertMany(payload);

//         res.status(201).send({
//             success: 1,
//             message: "descripton updated"
//         });


//     } catch (error) {
//         logger.log({
//             level: 'info',
//             message: `addSinglePageDescription api got error`
//         });
//         res.status(500).send('Something went wrong. Try again later.');
//     }
// })

// router.post("/getSinglePageDescription", async (req, res) => {
//     try {
//         logger.log({
//             level: 'info',
//             message: `getSinglePageDescription api called`
//         });

//         //   delete old one
//         const find = { type: "singlepage" }
//         const data =  await Description.find(find)

      

//         res.status(200).send({
//             success: 1,
//             data,
//             message: "descripton fecth"
//         });


//     } catch (error) {
//         logger.log({
//             level: 'info',
//             message: `getSinglePageDescription api got error`
//         });
//         res.status(500).send('Something went wrong. Try again later.');
//     }
// })



module.exports = router;

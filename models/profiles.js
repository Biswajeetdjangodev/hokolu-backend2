const mongoose = require('mongoose');

const generalSchema = new mongoose.Schema(
    {

        name: {
            type: String,
            // required: true,
            trim: true
        },
        views: {
            type: Number,
            default:0
        },
        profileType: {
            type: String,
            trim: true
        },
        gender: {
            type: String,
            // required: true,
        },
        age: {
            type: Number,
        },
        weight: {
            type: Number,
        },
        height: {
            type: Number,
        },
        bust_waist_hip: {
            type: String,
        },
        ethincity: {
            type: String,
        },
        nationality: {
            type: String,
        },
        language: {
            type: String,
        },
        state: {
            type: String,
            trim: true

        },
         city: {
            type: String,
            trim: true
        },
        locality: {
            type: String,
            trim: true
        },

    }, { _id : false }
)

const contactSchema = new mongoose.Schema(
    {

        whatsapp: {
            type: String,
        },
        contact: {
            type: String,
        }
    }, { _id : false }
)



const profileSchema = new mongoose.Schema(
    {   
        profileId:{
            type:String,
            // required:true
        },
        roleType: {
            type: String,
            // required: true,
            trim: true
        },
       
        createdAt: {
            type: Number,
            default: Date.now()
        },
        title: {
            type: String,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        isDeleted: {
            type: Number,
            default: 0
        },
        contacts:contactSchema,
        services: {
            type: [String],
        },
        images: {
            type: [String],
        },
        general:generalSchema

    },
    {
        timestamps: true
    }
);

const Profiles = mongoose.model('profiles', profileSchema);

module.exports = Profiles;
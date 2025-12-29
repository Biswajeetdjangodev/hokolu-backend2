const dotenv = require("dotenv");
const nodemailer = require("nodemailer");

// to use env file data
dotenv.config();
const sendmail= async(req)=>{
// create transporter
let transporter = await nodemailer.createTestAccount({
    host:process.env.EMAIL_HOST,
    port:process.env.EMAIL_PORT,
    secure:false, //true for 465, false for other ports
    auth:{
        user:process.env.EMAIL_USER,  //ADMIN GMAIL ID
        pass:process.env.EMAIL_PASS //ADMIN PASSWORD
    }
})

return transporter

}

module.exports = sendmail;





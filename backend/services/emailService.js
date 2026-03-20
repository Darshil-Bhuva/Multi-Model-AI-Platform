const nodemailer = require("nodemailer");
const dotenv = require("dotenv");
dotenv.config();


const emailTemplates = {
  registration: {
    subject: "Welcome to multimodel prompt model",
    text: (username ) =>
      `Hello ${username}!! \nYou are successfully registered to Dynamic Multi-Model Prompt Execution and Response Comparison Platform`
  },

  resetPassword: {
    subject: "Reset Your Password",
    text: ( username ) =>
      `Hello ${username},\n\nYour password has been reset successfully.`
  }
};


const sendEmail = async function (email, username, action) {
    try{
        
        const template = emailTemplates[action];

        let transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.GOOGLE_APP_PASSWORD
        }
    });

    let info = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: template.subject,
        text: template.text(username)
    });

    console.log("Email sent:", info.response);
    }catch(error){
        console.log("Error during email sending in emailService:", error);
        return error;
    }
}

module.exports = sendEmail;
const nodemailer=require("nodemailer")

async function sendEmail (to,subject,html){
    try{
    const transporter=nodemailer.createTransport({
        service:"gmail",
        auth:{
            user:process.env.EMAIL_USER,
            pass:process.env.APP_PASSWORD
        }
    })
    
    let mailOptions={
       from:process.env.EMAIL_USER,
       to,
       subject,
       html
    }
   await transporter.sendMail(mailOptions)
   console.log("✅ Email sent to:", to);
   }
   catch(err){
     console.error("❌ Email sending failed:", err.message);
     throw new Error("Failed to send email");
   }
}

module.exports=sendEmail
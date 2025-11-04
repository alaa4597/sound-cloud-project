const mongoose=require("mongoose")
const dotenv=require("dotenv")
dotenv.config()


function connectDB(){
    try{
       mongoose.connect(process.env.URI)
       console.log("connected to mongoDB server successfully");
       
    }
    catch(err){
        console.log("failed to connect with mongoDB server",err);
        
    }
}

module.exports= connectDB
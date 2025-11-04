const mongoose=require("mongoose")

const Audio_schema=new mongoose.Schema({
    title:{
        type:String,
        required:true,
        minlength:3
    },
   genre:{
        type:String,  
        required:true,
        enum: ["Pop", "Rock", "Jazz", "Classical", "Rap"]
   },
   isPrivate:{
    type:Boolean,
    default:false
   },
   cover_image:{
    type:String,
    default:null
   },
   audio_url:{
     type:String,
     required:true
   },
   user:{
    type:mongoose.Schema.Types.ObjectId,  
    ref:"users"    
   }
}, { timestamps: true })

const audios=mongoose.model("audios",Audio_schema)

module.exports=audios


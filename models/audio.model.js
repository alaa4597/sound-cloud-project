const mongoose=require("mongoose")

const Audio_schema=new mongoose.Schema({
    title:{
        type:String,
        required:true,
        minlength:3
    },
   genre:{
        type:String, //    type:[string] وهيبقي array of strings فهيبقي array  دا هضيفهم في genera دا زي input لو هاوز اضيف اكتر من نوع لل 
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
    type:mongoose.Schema.Types.ObjectId, //   objectId بتاعه اللي هو عندي هنا  _id باستخدام user collection معين موجود جوا document  فانا بشاور علي string,number,boolean دي ممكن تكون 
    ref:"users"   // This tells Mongoose: “this ID points to the User model”      اللي عاوز اشاور عليهmodel بتاع collection بكتب فيها اسم 
   }
}, { timestamps: true })

const audios=mongoose.model("audios",Audio_schema)

module.exports=audios


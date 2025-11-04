const mongoose=require("mongoose")


 let schemas= new mongoose.Schema({
    username:{
        type:String,
        required:true,
        minlength:2
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
        minlength:8
    },
    role:{
        type:String,
        enum:["admin","user"],
        default:"user"
    },
    profile_picture:{
        type:String,
        default:null
    }
 })

 const users=mongoose.model("users",schemas)
 module.exports=users
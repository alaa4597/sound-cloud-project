const users = require("../models/users.models")


async function getProfileData(req,res) {
    try{
    const {id}=req.user
    let findUser=await users.findById(id)
    if(!findUser){
       return res.status(400).json({message:"user not found"})
    }
    let {password:_,...userData}=findUser.toObject()
     res.status(200).json({
        message:"your profile info",
        user:userData   
     })
    }
    catch(err){
       console.log("error is",err);
       
    }
}




 async function updateProfileData(req,res) {
    try{
      let {id}=req.user
      let findUser=await users.findById(id).select("-password")   
      if(!findUser){
            return res.status(400).json({message:"user not found"})
      }
      let{username}=req.body
      let profile_picture=req.file
      console.log(username);
      console.log(profile_picture);
      
      

      if( username) {
         findUser.username=req.body.username}
      if(profile_picture){ 
         findUser.profile_picture= req.file?req.file.path:findUser.profile_picture
      } 
      
       if(!username || !profile_picture){
           return res.status(400).json({ message: "Please enter field you want to update" });
       }
      await findUser.save() 
      
      res.status(200).json({
         message:"your infornation updated successfully",
         findUser
      })
      
    }
    catch(err){
      console.log("error is",err);
      
    }
}


module.exports={getProfileData,updateProfileData}




 
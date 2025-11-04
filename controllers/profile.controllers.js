const users = require("../models/users.models")

//  اشيك عليه واشوفه هل هو موجود في الداتا بيز ولا لاء payload وانا هاخد token  بتاعه لازم يكون مسجل دخول قبل كدا فهو هيدخل ب profile لازم اللي يدخل يشوف ال 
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
        user:userData  // password وانا استثنيت _id,username,email كدا هيكون شايل 
     })
    }
    catch(err){
       console.log("error is",err);
       
    }
}




 async function updateProfileData(req,res) {
    try{
      let {id}=req.user
      let findUser=await users.findById(id).select("-password")  //ان هو يتعرض للمستخدم password استثنيت 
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
      }//في الحالة دي بقول لو السمتخدم دخل ملف خد اللينك بتاعه غيره باللي موجود في الداتا بيز لو مدخلش خلي الملف القديم زي ما هو 
      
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




/*المسخة القديمة 
 async function updateProfileData(req,res) {
    try{
      let {id}=req.user
      let findUser=await users.findById(id)
      if(!findUser){
            return res.status(400).json({message:"user not found"})
      }
      let {username}=req.body
      
      if(!username){
         res.status(400).json({message:"please enter field you want to updata"})
      }
      users.updateOne({id},{$set:{username}},)
      //  { $set: { name: req.body.name, profileImage: imagePath } }     زي كدا $set بتاع object لو عاوز اعدل في كذا حاجه في حاجتين او 3 حاجات مع بعض مثلا بكتبها في 
      res.status(200).json({
         message:"your infornation updated successfully"
         
      })
      
    }
    catch(err){
      console.log("error is",err);
      
    }
}
 */
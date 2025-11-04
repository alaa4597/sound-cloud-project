const express=require("express")
const { getProfileData, updateProfileData } = require("../controllers/profile.controllers")
const verifyToke = require("../middlewares/auth.middleware")
const upload=require("../config/multer")
const router=express.Router()

// token دا هو اللي يدخل عليه بس اذن كدا لازم ابعت معاه account بتاع user ال protected route دا كدا يعتبر profile عشان ادخل علي 
//بتاع المستخدم دا ويدور عليه في الداتا بيز ويعرض البيانات بتاعته _id دا token  بتاع payload علشان يشوف بقي من خلال  

router.get("/profile",verifyToke,getProfileData)

router.put("/profile",verifyToke,upload.single("profile_picture"),updateProfileData)
//  بستخدمها في حالة الملفات بس صور صوت وفيديوهات multer لان multer مش محتاج اعمله ب usernameو username,profile_pictutre هنا اتا بعدل في 
// Single يعتيبر ملف واحد بس فهستخدم profile_picture فانا هعدل علي 
// req.file فهيبقي Single وكمان لو هستخدم 
// req.files فهيبقي array وكمان لو هستخدم 
// req.files فهيبقي fields وكمان لو هستخدم 


module.exports=router



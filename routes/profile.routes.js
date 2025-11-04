const express=require("express")
const { getProfileData, updateProfileData } = require("../controllers/profile.controllers")
const verifyToke = require("../middlewares/auth.middleware")
const upload=require("../config/multer")
const router=express.Router()

 
router.get("/profile",verifyToke,getProfileData)

router.put("/profile",verifyToke,upload.single("profile_picture"),updateProfileData)
 


module.exports=router



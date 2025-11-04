const {signup,login} = require("../controllers/auth.controllers")
const upload=require("../config/multer")
const express=require("express")
const router=express.Router()


router.post("/signup",upload.single("profile_picture"),signup)
router.post("/login",login)


module.exports=router
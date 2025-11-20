const {signup,login} = require("../controllers/auth.controllers")
const upload=require("../config/multer")
const express=require("express")
const validatorMiddleware = require("../middlewares/validation.middleware")
const { registerValidator, loginValidators } = require("../validation/auth.validation")
const router=express.Router()


router.post("/signup",upload.single("profile_picture"),registerValidator,validatorMiddleware,signup)
router.post("/login",loginValidators,validatorMiddleware,login)


module.exports=router
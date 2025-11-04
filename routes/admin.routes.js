const express=require("express")
const { getAllAudios, deleteAnyAudio } = require("../controllers/admin.controllers")
const router=express()
const verifyToken=require("../middlewares/auth.middleware")
const authorization = require("../middlewares/authorization")



router.get("/admin/audios",verifyToken,authorization("admin"),getAllAudios)


router.delete("/admin/audio/:id",verifyToken,authorization("admin"),deleteAnyAudio)



module.exports=router
const express=require("express")
const { postAudio, getUserAudio, get_listOf_audios, audio_play, updateAudio, deleteAudio } = require("../controllers/audio.controllers")
const verifyToke = require("../middlewares/auth.middleware")
const upload = require("../config/multer")
const optionalAuth = require("../middlewares/optionalAuth.middleware")
const router=express.Router()


router.post("/audio",verifyToke,upload.fields([
    {name: "audio_url",maxCount:1},
    {name:"cover_image",maxCount:1}
]),postAudio)  


router.get("/audio",get_listOf_audios)   


router.get("/audio/mine",verifyToke,getUserAudio)
 

router.get("/audio/stream/:id",optionalAuth,audio_play) 

router.put("/audio/:id",verifyToke,upload.single("cover_image"),updateAudio)   


router.delete("/audio/:id",verifyToke,deleteAudio) //delete your own audio file


module.exports=router
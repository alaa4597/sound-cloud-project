const express=require("express")
const { postAudio, getUserAudio, get_listOf_audios, audio_play, updateAudio, deleteAudio } = require("../controllers/audio.controllers")
const verifyToke = require("../middlewares/auth.middleware")
const upload = require("../config/multer")
const optionalAuth = require("../middlewares/optionalAuth.middleware")
const router=express.Router()


router.post("/audio",verifyToke,upload.fields([
    {name: "audio_url",maxCount:1},
    {name:"cover_image",maxCount:1}
]),postAudio) // ان هو يرفع ملف صوتي بس لازم يكون مسجل دخول الاول user,admin ينفع لاي حد سواء 


router.get("/audio",get_listOf_audios)  // private  اللي المستخدمين رفعوها مش  Public بيعرض كل الملفات الصوتية للي تم رفعها من كل المستخدمين لكن فقط الملفات العامة public دا هو route
//   يقدر يشوفه حتى أي زائر (مش عامل تسجيل دخول) ممكن تشوف الملفات العامةلأنه الهدف منه إن الناس تقدر تسمع أو تستعرض الأصوات اللي الناس التانية رفعوها بشكل عام. Admin يقدر يشوفه و user لمستخدم العادي 
//  يقدر يشوفها سواء بقي مسجل دخول او لاءproject هو اللي رفعها واي حد يدخل علي admin او user سواء ال project بتاعت ملفات الصوت كلها اللي عندي في list دي كدا بتعرضلي 


router.get("/audio/mine",verifyToke,getUserAudio)
//important => حسب التاريخ والاسم والنوع sort  زياده لازم ازودها زي ان خلي لمستخدم لما اعرضله البيانات زي ان هو يختار مثلا الانوا للي عوزه تجيله ويقجر يمله feachers لازم لما اعرض للمستخدم بيانات في 


router.get("/audio/stream/:id",optionalAuth,audio_play)//  route parameter اللي عندي او اي ملف صوت دوست عليه وعاوز اشغله ك list اللي بدوس عليه وعاوز اشغله من audio ك  بتاع id هبعت 


router.put("/audio/:id",verifyToke,upload.single("cover_image"),updateAudio)  // title, genre, privacy, or cover image تعديل الملف الصوتي علي 


router.delete("/audio/:id",verifyToke,deleteAudio) //delete your own audio file


module.exports=router
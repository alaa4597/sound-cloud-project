const audios = require("../models/audio.model")
const users = require("../models/users.models")
const fs=require("fs")
const path=require("path")
const mime = require("mime-types");
const file_type=require("file-type");
const { loadavg } = require("os");



 async function postAudio(req,res) {
    try{
    const id=req.user.id
    const{title,genre,isPrivate}=req.body
    const audio_url = req.files?.audio_url?.[0]; //req.files.audio_url[0]  object وبيكون عباره عن audio_url اللي ايمها array ودا هيجيبلي اول ملف في 
    const cover_image = req.files?.cover_image?.[0];
    console.log("AUDIO",audio_url)
    console.log("COVER_IMAGE",cover_image);
    
    if(!title|| !genre || !audio_url){
        res.status(401).json({message:"title,genre and audio are required"})
    }
    let findUser=await users.findById(id)
    if(!findUser){
        res.status(400).json({message:"you need to regisret first then you allow to upload any file"})
    }
    let audio=await audios.create({
       title,
       genre,
       isPrivate,
      cover_image:cover_image.path,
      audio_url:audio_url.path,
      user:id
    })

    let full_doc=await audios.findById(audio._id).populate({
        path:"user", //   user اللي هو ref دا كدا بيكون مفس اسم الحقل  اللي عملت بيه 
        select:{password:0}
    })

    res.status(200).json({
        message:"audio added successfully",
        audio_info:full_doc
    })
   }
   catch(err){
    console.log("error",err)
   }
}



async function get_listOf_audios(req,res) {
    try{
    const allAudios=await audios.find({isPrivate:false}).populate({
        path:"user",
        select:{username:1,profile_picture:1,_id:0} // username,profile_picture بس هي user كدا اللي هيعرضهولي من بيانات
    })
    res.status(200).json({
        message:"Public audios fetched successfully",
        allPublicAudios:allAudios
    })
   }
   catch(err){
    console.log("error:",err);
    
   }
}



async function getUserAudio(req,res) {
    try{
   let id =req.user.id
   let findUser=await users.findById(id)
   if(!findUser){
    res.status(400).json({message:"you need to regisret first then you allow to get your audios"})
   }
   let allAudios=await audios.find({user:findUser._id}).populate({
    path:"user",
    select:{username:1,profile_picture:1,_id:0}
   }).lean() //  audio بتاع model بتاعه اللي مسجل بيه في _id اللي المستخدم رفعها فبدور عليها باستخدام audios انا بدور علي 
    res.status(200).json({
        message:"your audois fetched successfully",
        your_audios:allAudios
    })
   }
   catch(err){
      console.log("error",err);  
     }
}



async function audio_play(req,res) {
    try{
    let audio_id=req.params.id
    let find_sound=await audios.findById(audio_id)
    if(!find_sound){
        res.status(400).json({message:"audio not found"})
    }

    //  authorization: لو الملف private لازم يكون المالك أو admin
    if (find_sound. isPrivate) {
      if (!req.user) return res.status(401).json({ message: 'Authentication required' });// مش مبعوته token في حالة لو 
      if (req.user.id !== find_sound.user.toString() && req.user.role !== 'admin')  //    اذن كدا هيكون ممنوع انه يشوف الملف الصوتي دا admin بتاع المستخدم اللي رفع الملف الصوتي ومكانش كمان id اللي داس علي الملف الصوتي بيساوي user اللي هي اصلا token اللي مبعوت مع id لو مكانش 
        return res.status(403).json({ message: 'Forbidden' });
    }

    // console.log("AUDIO_URL_full_path",find_sound.audio_url);  // D:\sound-cloud\uploads\audio\1761334344289-1xsDmAYVlrs.mp3  اللي انا مخزنه في الداتا بيزdrive D دا كدا بيعرضلي مسار الملف كله من اول 
    //const relative_path=path.relative(process.cwd(), find_sound.audio_url)
    // console.log(process.cwd()); // D:\sound-cloud  منه اللي هو backend server اللي ابتديت اشغل project دا كدا هيطبعلي المكان اللي بيشتغل منه 
    //console.log("relative_path",relative_path); // uploads\audio\1761334344289-1xsDmAYVlrs.mp3  اللي هو project دا كدا هيعرضلي المسار النسبي للملف دا بالنسبة للمكان اللي بشغل منه 
     
   // الافضل بس عادي المسار النسبي مش  هتفرق بس المسار الكلي هو الافضل absolute path انا بستخدم stream في حاله 

    let full_path=path.join(process.cwd(),find_sound.audio_url) // المسار النسبي بتاع الملف اللي انا مخزنه في الداتا بيز + project دا كدا الناتج بتاعه المكان اللي شغال منه 
     // لو حابب تتأكد إن الملف موجود فعلًا
    if (!fs.existsSync(full_path)) {
      return res.status(404).json({ message: "File not found on server" });
    }


   //نجهّز الـHeaders الخاصة بالـStreaming
    const stat = fs.statSync(full_path);
    console.log(stat);
    
    const fileSize = stat.size;
    const range = req.headers.range;

     //let content_type=mime.lookup(full_path) // بتاعه mime_type الفانكشن دي بديها المسار بتاع الملف اللي عاوز اجيب 
     //console.log(content_type);// video/mp4 مع ان المفروض تكون video بيعرض كدا مع application/mp4
     //console.log(full_path);//D:\sound-cloud\uploads\audio\1761470224373-Facebook_4.mp4     mp4 بتاعه هو extensio اهو 

    /* if (!content_type || content_type === "application/mp4") {
      const ext = path.extname(full_path).toLowerCase();
        if (ext === ".mp4") content_type = "video/mp4";
           else if (ext === ".mkv") content_type = "video/x-matroska";
             else if (ext === ".mov") content_type = "video/quicktime";
                else if (ext === ".avi") content_type = "video/x-msvideo";
      }

     console.log("content_type",content_type);// video/mp4  كدا المشكله اتحلت وبقي 
     console.log(full_path)*/

  let fileType=await file_type.fileTypeFromFile(full_path)//  { ext:   mime:  } object  علشان استني النتيجة والنتيجة بتكون عباره عن Await فبستخدم promise دي كدا بترجع 
  console.log("mimeType",fileType); //  mimeType { ext: 'mp4', mime: 'video/mp4' }   ودا شكل النتيجة  fileType.mime  هكتب mime type لو عاوز اجيب 
   console.log(full_path)
  // if(!fileType || !fileType.mime.startsWith("video/")){
  //     return res.status(400).json({ message: "File is not a valid video" });
  // }
   

 if (range) {
    console.log("Range",range);
    
  const parts = range.replace(/bytes=/, "").split("-");
  const start = parseInt(parts[0], 10);
  const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

  const chunkSize = end - start + 1;
  const file = fs.createReadStream(full_path, { start, end });

  //let content_type=mime.getType(full_path) // بتاعه mime_type الفانكشن دي بديها المسار بتاع الملف اللي عاوز اجيب 
  
  

  const head = { //response دا كدا شكل 
    "Content-Range": `bytes ${start}-${end}/${fileSize}`,
    "Accept-Ranges": "bytes",
    "Content-Length": chunkSize, //دا كدا حجم كل جزء هيوصل للمستخدم 
    "Content-Type": fileType.mime,  //mime type دا بقي هو 
  };

  res.writeHead(206, head); 
  file.pipe(res);
} else {  //   تاني وعاوز اشغله فباخده كملف كامل مفيش فيه اجزاءapplication بتاعه من url  لملف او لو شوفت doownload لما اكون مثلا عاوز اعمل range دا بقي في حاله لو مفيش 
  const head = {
    "Content-Length": fileSize,
    "Content-Type":fileType.mime,
  };
  res.writeHead(200, head);
  fs.createReadStream(full_path).pipe(res);
}


    // let readedFile=fs.createReadStream(full_path).pipe(res)
    // res.status(200).json({message:"audio plays successfully",user_id:find_sound.user,sound_file:readedFile})
}
    catch(err){
        console.log("error",err);
    
      }
}



async function updateAudio(req,res) {
  try{
    let audio_id=req.params.id // بتاع الملف الصوتي اللي المستخدم عاوز يعدل فيه id دا 
    let find_audio=await audios.findById(audio_id)
    if(!find_audio){
      return  res.status(404).json({ message: "Audio not found" })
    }
     
    console.log("checking:",find_audio.user.equals(req.user.id));
    console.log("id_DB",find_audio.user);
    console.log("id_token",req.user.id);
    
    
    
    if( !find_audio.user.equals(req.user.id) && req.user.role!=="admin"){ // يبقي مش هينفع يعدل علي اي حاجه admin  اللي مبعوت من المتصفح لو مكانش هو المستخدم دا وكمان لو مكانش token بتاع _id بتاع المستخدم اللي رفع الملف الصوتي دا مع _id بقارن 
      return  res.status(403).json({ message: "Not authorized" }) 
    }
    

    //  يبقي يعدل زي ما هو عايز (admin او لو مكانش user لو بقي الشرط اللي فوق متمتحقشش (ان هو مش نفس 
    let cover_image=req.file?req.file.path:null
    let {title,genre,isPrivate}=req.body
    if(!title && !genre && isPrivate===undefined && !cover_image){ // لو مفيش ولا واحده منهم هرجعله كدا title,genre,isPrivate,cover_image كدا بقوله لو مفيش 
      return res.status(400).json({ message: "No fields provided to update" });
    }

    let allowedFields=["title","genre","isPrivate"]
    for(let field of allowedFields){
      if(req.body[field] !==undefined){
        find_audio[field]=req.body[field]
      }
    }

    if(cover_image){//لو المستخدم رفع صوره الملف اللي عاوز يغيره فبشيك علي ان هو موجود في الداتا بيز ولا لاء وكمان من مكان وجوده علي الهارد
      if(find_audio.cover_image && fs.existsSync(find_audio.cover_image) ){  //لو لقيت الملف في الداتا بيز او في الهارد في المكان اللي قولتله احفظه فيه 
        fs.unlinkSync(find_audio.cover_image) //  بديها المسار بتاع الملف اللي عاوز امسحه وبتمسحه من الهارد file system library دي فانكشن موجوده جوا 
      }
      find_audio.cover_image=cover_image // وببدل قيمته باللي موجوده في الداتا بيز 
    }

    await find_audio.save()
    res.status(200).json({
      message:'infornation updated successfully',
      updated_audio:find_audio.toObject()
    })

  }
  catch(err){
    console.log("Error",err);
  }
}


async function deleteAudio(req,res) {
  try{
     let id=req.params.id // req بتاع الملف الصوتي اللي عاوز امسحه اللي هيتبعتلي مع id دا  
     let find_audio=await audios.findById(id)
     if(!find_audio){
       return  res.status(404).json({ message: "Audio not found to delete" })
     }

     if(!find_audio.user.equals(req.user.id) && req.user.role!=="admin"){ // Admin يعمي اللي داخل يحذف الملف دا مش المستخدم الاصلي ولا حتي كمان 
          return  res.status(403).json({ message: "Not authorized" }) 
     }
       // حذف الملفات الفعلية من الـ disk (لو موجودة)
       let deletedFiles=[find_audio.audio_url,find_audio.cover_image]
       for(let filePath of deletedFiles){
        if(filePath && fs.existsSync(filePath)){ // احذفه disk لو كان الملف دا موجود في الداتا بيز وكمان موجود في 
           fs.unlinkSync(filePath)
        }
       }

      // حذف الـ document من MongoDB
     let deleted_audio=await audios.findByIdAndDelete(id) //   يه معلومات عن نتيجة العملية — مش البيانات نفسها. object بترجع deleteOne اللي اتحذف فعلا علي عكس dicument الفانكشن دي بترجع 
    //  {
    //    acknowledged: true,  // يعني العملية اتنفذت
    //     deletedCount: 1      // عدد الـ documents اللي اتحذفت فعلاً
    // }

    res.status(200).json({
      message:'audio deleted successfully',
      deletedAudio:deleted_audio.toObject()
    })
  }
  catch(err){
    console.log("Error deleting audio:",err);
    
  }
}



module.exports={postAudio,get_listOf_audios,getUserAudio,audio_play,updateAudio,deleteAudio}
























//  مش هيبوظ لأنك بتستخدمي المسار النسبي اللي يبدأ من داخل المشروع نفسه. cloud المسار النسبي فايدته عني لما تنقلي الكود على سيرفر تاني أو 
//ليه بنعمل كده؟
//لأن المسار الكامل بيتغيّر من جهاز لجهاز لكن المسار النسبي بيشتغل في أي مكان 
// مثلاً:

// D:\sound-cloud\uploads\song.mp3 على جهازك: الملف في 
//  /var/www/sound-cloud/uploads/song.mp3 على سيرفر الإنتاج: ممكن يكون في  
// لو خزنّا المسار الكامل، الكود هيبوظ على السيرفر.
//   هيشتغل في أي مكان ✅ uploads/song.mp3، لكن لو خزنّا المسار النسبي  

//الخلاصة:
// المسار النسبي بيخلي الكود بتاعك "مرن
//  الكود ينضل شغال زي ما هو Linux  أو على سيرفر E:  إلى  D:يعني لو المشروع اتنقل من D: إلى E: أو على سيرفر Linux،  

 

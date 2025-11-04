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
    const audio_url = req.files?.audio_url?.[0];  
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
        path:"user",  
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
        select:{username:1,profile_picture:1,_id:0}  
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
   }).lean()  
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

    if (find_sound. isPrivate) {
      if (!req.user) return res.status(401).json({ message: 'Authentication required' });
      if (req.user.id !== find_sound.user.toString() && req.user.role !== 'admin')   
        return res.status(403).json({ message: 'Forbidden' });
    }


    let full_path=path.join(process.cwd(),find_sound.audio_url)  
    if (!fs.existsSync(full_path)) {
      return res.status(404).json({ message: "File not found on server" });
    }


    const stat = fs.statSync(full_path);
    console.log(stat);
    
    const fileSize = stat.size;
    const range = req.headers.range;

  let fileType=await file_type.fileTypeFromFile(full_path)  
  console.log("mimeType",fileType);  
   console.log(full_path)
   

 if (range) {
    console.log("Range",range);
    
  const parts = range.replace(/bytes=/, "").split("-");
  const start = parseInt(parts[0], 10);
  const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

  const chunkSize = end - start + 1;
  const file = fs.createReadStream(full_path, { start, end });

  //let content_type=mime.getType(full_path) 
  

  const head = { //response دا  شكل 
    "Content-Range": `bytes ${start}-${end}/${fileSize}`,
    "Accept-Ranges": "bytes",
    "Content-Length": chunkSize, 
    "Content-Type": fileType.mime,  
  };

  res.writeHead(206, head); 
  file.pipe(res);
} else {   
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
    let audio_id=req.params.id  
    let find_audio=await audios.findById(audio_id)
    if(!find_audio){
      return  res.status(404).json({ message: "Audio not found" })
    }
     
    console.log("checking:",find_audio.user.equals(req.user.id));
    console.log("id_DB",find_audio.user);
    console.log("id_token",req.user.id);
    
    
    
    if( !find_audio.user.equals(req.user.id) && req.user.role!=="admin"){ 
      return  res.status(403).json({ message: "Not authorized" }) 
    }
    

    let cover_image=req.file?req.file.path:null
    let {title,genre,isPrivate}=req.body
    if(!title && !genre && isPrivate===undefined && !cover_image){  
      return res.status(400).json({ message: "No fields provided to update" });
    }

    let allowedFields=["title","genre","isPrivate"]
    for(let field of allowedFields){
      if(req.body[field] !==undefined){
        find_audio[field]=req.body[field]
      }
    }

    if(cover_image){ 
      if(find_audio.cover_image && fs.existsSync(find_audio.cover_image) ){   
        fs.unlinkSync(find_audio.cover_image)  
      }
      find_audio.cover_image=cover_image 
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
     let id=req.params.id   
     let find_audio=await audios.findById(id)
     if(!find_audio){
       return  res.status(404).json({ message: "Audio not found to delete" })
     }

     if(!find_audio.user.equals(req.user.id) && req.user.role!=="admin"){ 
          return  res.status(403).json({ message: "Not authorized" }) 
     }
    
       let deletedFiles=[find_audio.audio_url,find_audio.cover_image]
       for(let filePath of deletedFiles){
        if(filePath && fs.existsSync(filePath)){  
           fs.unlinkSync(filePath)
        }
       }

     
     let deleted_audio=await audios.findByIdAndDelete(id)  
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



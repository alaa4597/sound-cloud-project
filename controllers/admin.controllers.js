const audios = require("../models/audio.model");
const users = require("../models/users.models");
const fs=require("fs")

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}


async function getAllAudios(req,res) {
    try{
       let allowedFilter=["title","genre","isPrivate"]
       let filter={}

       let sortedField=req.query.sortBy || 'createdAt';  
       let sortedOrder=req.query.order==="asc"?1:-1         

       for(let key of allowedFilter.filter(i =>req.query[i]!==undefined)){  
          let value=req.query[key]
          filter[key]= key==="title"?{$options: 'i',$regex:escapeRegex(value)} : key==="isPrivate"?value==="true":value  
       }
 
        let allAudios=await audios.find(filter).populate({
            path:"user",
            select:{password:0,_id:0}
        }).sort({[sortedField]:sortedOrder})   

        if(allAudios.length===0){
           return res.status(404).json({ message: "No audio files found" });
        } 
        // filter on role 
        if (req.query.role) {
             allAudios = allAudios.filter(audio => audio.user?.role === req.query.role);
          } 

        res.status(200).json({
            message:"all application audios",
            count:allAudios.length,
            all_audios:allAudios
        })
    }
    catch(err){
        console.log("Error:", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
}



async function deleteAnyAudio(req,res) {
    try{
         let id=req.params.id
         let findAudio=await audios.findById(id)
         if(!findAudio){
            return res.status(400).json({message:"audio not found"})
         }

         let deletedAudio=await audios.findByIdAndDelete(id)


        let deletedFiles=[findAudio.cover_image,findAudio.audio_url] 
        for(let file of deletedFiles ){
             if(file && fs.existsSync(file) ){ 
             fs.unlinkSync(file)
        }  
        }

        res.status(200).json({
            message:"audio deleted successsfully",
            deletedAudio:deletedAudio.toObject()
        })
    }
    catch(err){
        console.log("Error",err);
    }
}



module.exports={getAllAudios,deleteAnyAudio}
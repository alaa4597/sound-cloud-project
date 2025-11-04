const multer=require("multer")
const fs=require("fs")
const path=require("path")  


let storageData=multer.diskStorage({   
    destination:(req,file,cb)=>{  
        let location=""
        if(file.fieldname==="audio_url"){
            location="audio"
        }
        else if(file.fieldname==="profile_picture"){
            location="profile"
        }
        else if(file.fieldname==="cover_image"){
           location="cover"
        }

        let folder_path=path.join('uploads',`${location}`)  
        fs.mkdirSync(`uploads/${location}`,{recursive:true})  

        console.log(__dirname);   
         console.log("FIELD:", file.fieldname);
         console.log("mimeType",file.mimetype)
         console.log("FULL PATH:", folder_path);

        cb(null,folder_path)  
    },

    filename:(req,file,cb)=>{  
          cb(null,Date.now()+ '-'+file.originalname)  
    }
})



const upload=multer({   
    storage:storageData,
    limits:{
      fileSize: 60*1024*1024  // max 60MB per file
    },
    fileFilter:function (req,file,cb) {
       let audioTypes=["audio/mpeg","audio/mp4","video/mp4"]
       let imageTypes = ["image/png", "image/jpeg", "image/avif"]
       if(file.fieldname==="audio_url" && audioTypes.includes(file.mimetype)){   
        cb(null,true)
       } 
       else if(file.fieldname==="profile_picture" || file.fieldname === "cover_image" && imageTypes.includes(file.mimetype)){
         cb(null,true)
       }
       else{
         cb(new Error ("File type not allowed"),false)
       }
    }
})

module.exports=upload


 
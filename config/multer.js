const multer=require("multer")
const fs=require("fs")
const path=require("path")  //path دي علشان تجيب 


let storageData=multer.diskStorage({  // (cloud ننا هنخزن الملفات على الهارد (مش في الذاكرة أو  Multer علشان نقول ل  diskStorage() هنا بنستخدم 
    destination:(req,file,cb)=>{  //   Where to Save the File دا بعمل فيه اسم المكان اللي عاوز احفظ فيه الملفات 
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

        let folder_path=path.join('uploads',`${location}`)  //   دي ثابته project هو هيعمله كدا كدا المسار النسبي هو زي ما هو لان الملفات اللي في folder خد الكود في اي developer از لو cloud  علي project اللي المفروض يتخزن بيه في الداتا بيز لان المسار النسبي هو مرن اكتر يعني مهما رفعت relative path دا كدا بيطبعلي 
        fs.mkdirSync(`uploads/${location}`,{recursive:true}) // recursive:true دي كدا بتشوف لو اسم المجلد بالملفات اللي فيه موجود لو موجود تمام لو مش موجودج بتعمله ودي خطوة مهمه هلشان لو نسيت اعمل الملفات دي ودا بيتعمل عن طريق اللي انا ضيفته 

        console.log(__dirname);  // D:\sound-cloud\config دا بيطلع مكان المسار اللي انا ولقفه فيه دلوقتي اللي هو 
         console.log("FIELD:", file.fieldname);
         console.log("mimeType",file.mimetype)
         console.log("FULL PATH:", folder_path);

        cb(null,folder_path) // سيف الملف في المكان اللي انا كتبتهولك دا error دي كدا قوله في حالة لو مفيش 
    },

    filename:(req,file,cb)=>{  // What to Name the File    file دا كدا الاسم اللي هسمي بيه 
          cb(null,Date.now()+ '-'+file.originalname) //في حالة لو مفيش غلط سيف الملف بالاسم دا 
    }
})



const upload=multer({  //   يكون مسؤول عن 📦 استقبال الملفات المرفوعة من المستخدم،✅ التحقق من نوعها وحجمها،💾 وتخزينها في المكان اللي إحنا محددينهmulter من مكتبة object دا هو عباره عن upload 
    // علطول controller  قبل middleware بستخدمها ك 
    storage:storageData,
    limits:{
      fileSize: 60*1024*1024  // max 60MB per file
    },
    fileFilter:function (req,file,cb) {
       let audioTypes=["audio/mpeg","audio/mp4","video/mp4"]
       let imageTypes = ["image/png", "image/jpeg", "image/avif"]
       if(file.fieldname==="audio_url" && audioTypes.includes(file.mimetype)){  //  المسموح بيها فعديها صحextensions  بتاعه موجود من ضمن extension و audio  اللي انا مدخلاه بيه بيساوي postman  بتاعه في key لو اللي داخل دا 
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


// زي upload في بقي كذا فانكشن بتكون علي 
//  كل واحدة بتتعامل مع نوع مختلف من رفع الملفات: multer دي كائن فيه دوال جاهزة من upload
//1:  لرفع ملف واحد فقط (زي صورة بروفايل واحدة) <= upload.single(fieldname)
//2:   لرفع مجموعة ملفات من نفس النوع (زي ألبوم صور).   <= upload.array(fieldname, maxCount)
//3:      audio+image+video لرفع أنواع مختلفة من الملفات زي <= upload.fields([{name, maxCount}, ...])

//1: router.post("/upload", upload.single("image"), (req, res) 

// 3: router.post("/upload", upload.fields([
//   { name: "cover", maxCount: 1 },
//   { name: "audio", maxCount: 1 }
// ]), (req, res) => {


// 2:router.post("/upload", upload.array("image",5), (req, res)     postman دا الاسم اللي تانا برفعه بيه من علي image 
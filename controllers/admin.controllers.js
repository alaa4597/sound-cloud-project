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

       let sortedField=req.query.sortBy || 'createdAt'; // اللي هيجيلي field انا برتب علي حسب 
       let sortedOrder=req.query.order==="asc"?1:-1        // خلي الترتيب تصاعدي يعني بيساوي 1 غير كدا خليه -1 يعني تنازلي asc هنا بقي بحدد عاوز ارتب ترتيب تصاعدي ولا تنازلي لو هو بيساوي 

       for(let key of allowedFilter.filter(i =>req.query[i]!==undefined)){ // filter هي المصفوفة بعد لما اتعملها key علشان افلتر العناصر اللي في المصفوفة الكيبره ويبقي منها العناصر اللي المستخدم بعتها بس علشان يبحث بيها وكدا تبقي قيمه filter هنا استخدمت 
          let value=req.query[key]
          filter[key]= key==="title"?{$options: 'i',$regex:escapeRegex(value)} : key==="isPrivate"?value==="true":value  
       }
// دي سواء كابتل او سمول value ودي مبتعملش فرق بين الحروف الكابتل و الاسمول يعني اي حاجه فيها {$options: 'i' دي مش شرط يكون اول كلمة بس لاء اي حاجه فيها الكلمة دي وبعدين زودت مان Title بجيب اي حاجه فيها الققيمة بتاعت title يعني اللي المستخدم بيدخلها لو كانت filter علي كل العناصر اليل اتعملها loop هنا انا بعمل 
// فبردوا مش هيحصل تضارب boolean هو عباره اصلا عت schema اللي عملته في field بحيث ان boolean فانا باللي عملته حولتها كدا الي string فهي تعتبر isPrivate وكمان عملت لو القيمة كانت 

        let allAudios=await audios.find(filter).populate({
            path:"user",
            select:{password:0,_id:0}
        }).sort({[sortedField]:sortedOrder})  //await User.find().sort({ age: 1 }); // 1 = ascending, -1 = descending      user لاء انا بجيبه من allAudios لبتاع object يعتبر كدا مش باخده من sort لان اللي بعمل بيه bracket natation  استخدمت 

        if(allAudios.length===0){
           return res.status(404).json({ message: "No audio files found" });
        }//فلازم اتشيك في حاله لو مكانش في اي عنصر في المصفوفه دي  Array of object اللي هترجع دي هتكون عباره عن 

        // filter on role 
        if (req.query.role) {
             allAudios = allAudios.filter(audio => audio.user?.role === req.query.role);
          }// بيساوي اللي المستخدم هيكتبهrole علي العناصر اللي جت بعد الاستعلام اللي هي مثلا هيرجعلي مصفوفة فيها شويه عناصر انا عاوز بقي العناصر اللي فيها filter دي انا بعمل 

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
             if(file && fs.existsSync(file) ){// اللي انا حفظاه فيه امسحه folder لو موجود في الداتا بيز وكمان مووجد في 
             fs.unlinkSync(file)
        }// uploads/audio اللي في files الملفات الصوتيه يبقي خلاص مش هيمسحه لانه مش موجود اصلا من ضمن folder  دا طيب ولو موجود في الداتا يز ومش موجود في folder  بتاع الملفات الصوتيه يبقي احذفه من Folder بالمنطق لو موجود في الداتا بيز يبقي اكيد موجود في 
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
const jwt=require("jsonwebtoken")

function verifyToke(req,res,next) {
    const token=req.headers["authorization"]
     token_without_Bearer=token?.split(" ")[1]
    //  text.split(" ")    Split on spaces    عند كل مسافة لو في مثلا اربع مسافات اذن هيقسمهم الي 5 مقاطع string بيقسم 
    if(!token_without_Bearer){
       return res.status(401).json({ message: 'Token missing' });
    }
    jwt.verify(token_without_Bearer,process.env.JWT_SECRET_ACCESS,(err,payload)=>{  // يعني ايه بقي ؟callback function دي انا استخدمتها ك 
        // اللي هي الكود بيقف عن اللحظه دي لحد ما تتنفذ وبعدين يدخل علي باقي الكود حتي لو دي هتاخد وقت طويل وباقي الكود مش هباخد وقت Asyncrous دي النسخة 
        if(err){
             return res.status(403).json({ message: 'Invalid or expired token' });
        }

         req.user=payload
          next()
    })
}

module.exports=verifyToke




/*
 synchronous دي النسخة 
function verifyToken(req, res, next) {
  try {
    const token = req.headers["authorization"];
    const token_without_Bearer = token?.split(" ")[1];

    if (!token_without_Bearer) {
      return res.status(401).json({ message: 'Token missing' });
    }

    // ✅ هنا نستخدم النسخة اللي بترجع payload مباشرة
    const payload = jwt.verify(token_without_Bearer, process.env.JWT_SECRET_ACCESS);

    // payload هي دي اللي كانت في jwt.sign وقت login
    req.user = payload;

    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

*/





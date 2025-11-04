const jwt=require("jsonwebtoken")

function verifyToke(req,res,next) {
    const token=req.headers["authorization"]
     token_without_Bearer=token?.split(" ")[1]
    if(!token_without_Bearer){
       return res.status(401).json({ message: 'Token missing' });
    }
    jwt.verify(token_without_Bearer,process.env.JWT_SECRET_ACCESS,(err,payload)=>{   
        if(err){
             return res.status(403).json({ message: 'Invalid or expired token' });
        }

         req.user=payload
          next()
    })
}

module.exports=verifyToke





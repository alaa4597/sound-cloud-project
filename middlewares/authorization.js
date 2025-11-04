function authorization(role) {
    function auth(req,res,next) {
         let user_role=req.user.role
         if(role !== user_role){
            return res.status(400).json({message:"access denied"})
         }
         next()
    }
    return auth   
}

module.exports=authorization
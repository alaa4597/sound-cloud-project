const users = require("../models/users.models")
const bcrypt=require("bcrypt");
const { generateAccessToken, generateRefreshToken, generateResetToken } = require("../utils/tokens");
const sendEmail = require("../utils/sendingEmail");


//signup
async function signup(req,res){
    try{
    let{username,email,password,role}=req.body
    let profile_picture=req.file? req.file.path:null  // null في حالة لو كان في ملف اتبعت اخد المسار بتاعه واخزنه يف الداتا بيز لو مفيش هخلي قيمته بتساوي 
   console.log("req.file.path:", profile_picture);
    
   //  Step 1: Check if email or password is missing
    if(!username || !email || !password){
        return res.status(400).json({ message: "Username,Email and password are required." });
    }

    //  Step 2: Check if user already exists
    let foundUser=await users.findOne({email})
    if(foundUser){
         return res.status(409).json({ message: "Email already in use." });
    }
    
    // 🔐 Step 3: Hash the password
       const saltRounds = 10;
    let hashed_password=await bcrypt.hash(password,saltRounds)

    // 💾 Step 4: Save the user in DB 
    let user_collection= await users.create({
        username,
        email,
        password:hashed_password,
        role,
        profile_picture,
        
    }) 

     // Step 5: Generate tokens 
    let access_token=generateAccessToken(user_collection._id,user_collection.role)
    let refresh_token=generateRefreshToken(user_collection._id,user_collection.role)

 
     // Step 6: httponlycookie واخليها تتخزن في res  مع refreshtoken  انا ييعت Set refresh token in HTTP-only cookie
     res.cookie("refreshToken",refresh_token,{
        httpOnly:true,
        //secure:true,
        sameSite:"lax",
        maxAge: 7*24*60*60*60  //7days
     })

      // Step 7: Return success with access token and user info
    let{password:_,...userData}=user_collection.toObject()  // js object بس هيعرضها للمستخدم ك document  اللي علي methods  وكل save,populate  ولكن اقدر اعمل عليه بعد كدا js object دا ك document كدا هيرجعلي 

    res.status(200).json({
        message:"sign up successful",
        accessToken:access_token,
        user:userData  // password وانا استثنيت _id,username,email كدا هيكون شايل 
})         
} 
catch(err){
    console.log("signup error is:" ,err);
     res.status(500).json({ message: "Server error. Please try again later." });
}
}


//login
async function login(req,res) {
    try{
    let{username,email,password}=req.body

    //2. Find the User by Email
    let foundUser=await users.findOne({email})
    if(!foundUser){
        return res.status(401).json({ message: "Invalid email or password" });
    }

    //3. Check Password with bcrypt
    let samePass=await bcrypt.compare(password,foundUser.password)
    if(!samePass){
       return res.status(401).json({ message: "Invalid email or password" });
    }

    //4. Generate New Access & Refresh Tokens
   let accessToken=generateAccessToken(foundUser._id,foundUser.role)
   let refresh_token=generateRefreshToken(foundUser._id,foundUser.role)

    //5. Save Refresh Token in Database
    foundUser.refresh_token=foundUser
    await foundUser.save()

    //6. Set Refresh Token in HTTP-only Cookie
    res.cookie("refreshToken",refresh_token,{
        //secure:true
        sameSite:"lax",
        httpOnly:true,
        maxAge: 7*24*60*60*60  //7days
    })

    //7. Return Access Token and User Info
    let{password:_,...userData}=foundUser.toObject()
    res.json({
      message: "Login successful",
      accessToken,
      user: userData,
    });
  }
   catch(err){
       console.error("Login error:", error);
       res.status(500).json({ message: "Server error. Please try again later." });
    }
}

//logout
async function logout(req,res) {
    try{
     // Get refresh token from cookie
     let {refreshToken}=req.cookie
     if(!refreshToken){
        return res.status(400).json({ message: "No refresh token found" });
     }

    // Find user with this refresh token
    let foundUser=await 

     // Clear cookie in browser
    res.clearCookie("refreshToken",{
        httpOnly:true,
        sameSite:"lax",
        maxAge: 7*24*60*60*60
    })//  اللي انا كنت حطاها configrations بنفس refresh token همسح 

     res.status(200).json({ message: "Logged out successfully" });
    }
    catch(err){
       console.error("Logout error:", error);
       res.status(500).json({ message: "Server error" });
    }
}





//forgetPassword
async function forgetPassword(req,res) {
    try{
    let{email}=req.body
     if (!email) 
      return res.status(400).json({ message: "Email is required" });

    //find user in db
    let findUser=await users.findOne({email})
    if(!findUser){
        res.status(400).json({message:"Reset link sent to your email  (if email exists) "})
    }

    let resetToken=generateResetToken(findUser._id)

    let subject="Reset your password";
    let html=
    `<p>Hello,</p>
    <p>Click the link below to reset your password:</p>
    <a href="http://localhost:${process.env.PORT}/resetPassword?tokrn=${resetToken}"> ResetToken</a>
    <p>This link will expire in 15 minutes.</p>
    `
    await sendEmail(findUser.email,subject,html)
    console.log(resetToken);
    res.status(200).json({ message: "Reset link sent (if email exists)" });   
   }
   catch(err){
    console.log("Error",err);
   }
}



async function resetPassword(req,res) {
    try{
    let{token}=req.query
    if(!token){
        return res.status(400).json({message:"Token missing"})
    }
    

    let{newpassword}=req.body
    let hashedNewPass=await bcrypt.hash(newpassword,12)
    users.password=hashedNewPass
    await users.save()

       res.status(200).json({ message: "Password has been updated successfully" });
     }
     catch(err){
        console.error("Reset password error:", err);
        res.status(403).json({ message: "Invalid or expired token" });
     }
    
}





module.exports={signup,login,logout,forgetPassword}
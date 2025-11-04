const jwt=require("jsonwebtoken")


const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return next();  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_ACCESS);
    req.user = decoded;  
  } catch (err) {

  }
  next();
};

module.exports=optionalAuth
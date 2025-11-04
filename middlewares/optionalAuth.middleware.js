const jwt=require("jsonwebtoken")

// Middleware اختياري للتحقق من token
const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return next(); // لو مفيش token → الزائر يكمل كزائر

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_ACCESS);
    req.user = decoded; // نحفظ بيانات المستخدم في req.user
  } catch (err) {
    // لو token غير صالح → نكمل كزائر
    // res.status(400).json({message:"Invalid or expired token"})
  }
  next();
};

module.exports=optionalAuth
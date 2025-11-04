const jwt=require("jsonwebtoken")

function generateAccessToken(id,role) {
   let payload={id,role}
   let secret_key=process.env.JWT_SECRET_ACCESS
   let duration={expiresIn:"12h"}
   return jwt.sign(payload,secret_key,duration)
}

function generateRefreshToken(id,role) {
    let payload={id,role}
    let secret_key=process.env.JWT_SECRET_REFRESH
    let duration={expiresIn:"10d"}
    return jwt.sign(payload,secret_key,duration)
}

function generateResetToken(id) {
    let payload={id}
    let secret_key=process.env.JWT_SECRET_RESET
    let duration={expiresIn:"15m"}
    return jwt.sign(payload,secret_key,duration)
}


module.exports={generateAccessToken,generateRefreshToken,generateResetToken}
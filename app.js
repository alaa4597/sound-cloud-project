const express=require("express")
const app=express()

const authRoutes=require("./routes/auth.routes")
const profileRouter=require("./routes/profile.routes")
const audioRoutes=require("./routes/audio.routes")
const adminRoutes=require("./routes/admin.routes")

app.use(express.json());




app.use("/auth",authRoutes)

app.use("/api",profileRouter)

app.use("/api",audioRoutes)

app.use("/api",adminRoutes)








module.exports=app
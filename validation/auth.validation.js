const{body}=require("express-validator")



const strongPassword=(field="password")=>{
    return body(field).notEmpty().withMessage(`${field} is required`).bail()
    .custom((value)=>{
       let regex= /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/
       if(!regex.test(value)){ 
        throw new Error("Password must be at least 8 characters and include uppercase, lowercase, number, and special character")
       }
       return true 
    })
}

 

const registerValidator=[
  body("username").trim().notEmpty().withMessage("Name is required").isLength({min:2}).withMessage("Name must be at least 2 characters").escape(),
  body("email").notEmpty().isEmail().withMessage("Invalid email format").normalizeEmail(),
  strongPassword("password")
]

 


const loginValidators=[
 body("email").trim().notEmpty().withMessage("email is required").isEmail().withMessage("Invalid email format").normalizeEmail(),
 body("password").trim().notEmpty().withMessage("Password is required")
]





module.exports={registerValidator,loginValidators}
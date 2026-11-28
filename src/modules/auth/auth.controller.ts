import {RequestHandler} from "express"
import { authService } from "./auth.service";
const register:RequestHandler=async(req,res)=>{
try {
    const result=await authService.signup(req.body)
    // console.log(result," result");
    // console.log(req.body);

    res.status(201).json({
        success:true,
        message:"User registered successfully",
        data:result
    })
} catch (error:any) {   
    res.status(500).json({
        success:false,
        message:error.message,
        error:error
    })
}
}

const login:RequestHandler=async(req,res)=>{
try {
    const {email,password}=req.body

    const result=await authService.login(email,password)
    res.status(200).json({
        success:true,
        message:"Login successful",
        data:result
    })

} catch (error:any) {   
    res.status(500).json({
        success:false,
        message:error.message,
        error:error
    })
}
}

export const authController={
    register,
    login,
}
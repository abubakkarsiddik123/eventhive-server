import bcrypt from "bcryptjs";

 const hashPassword=async(plainPassword:string)=>{
    return await bcrypt.hash(plainPassword,8)
}

const comparePassword=async(plainPasswod:string,hashPassword:string)=>{
    return await bcrypt.compare(plainPasswod,hashPassword)
}

export const passwordHelpers={
    hashPassword,
    comparePassword
}
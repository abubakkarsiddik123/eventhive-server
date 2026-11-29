import { pool } from "../../config/db";
import { jwtHelper } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelper";
import { IUser } from "./auth.interface";

const signup = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const hashPassword = await passwordHelpers.hashPassword(password);
  const result = await pool.query(
    `
    INSERT INTO users(name,email,password,role) 
    VALUES ($1,$2,$3,$4) RETURNING *
    `,
    [name, email, hashPassword, role],
  );

  return result.rows[0];
};

const login = async (email: string, password: string) => {
  const isUserExists = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
    `,
    [email],
  );
  const user=isUserExists.rows[0]


//   console.log(user,"user");
  if(!user || !await passwordHelpers.comparePassword(password,user.password)){
      throw new Error("Invalid Email or Password")
  }


  const token=  jwtHelper.generateToken({
    id:user.id,
    // name:user.name,
    // email:user.email,
    role:user?.role
  })

  delete user.password

  // console.log(token,"token");
  return{user,token}

};

export const authService = {
   signup,
  login,
};

import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import { jwtHelper } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelper";
import { IUser } from "./auth.interface";

const signup = async (payload: IUser) => {
  const {
  name,
  email,
  password,
  role = "attendee",
} = payload;

  const hashPassword = await passwordHelpers.hashPassword(password);
  

  try {
    const result = await pool.query(
      `
      INSERT INTO users(name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at, updated_at
      `,
      [name, email, hashPassword, role]
    );


    return result.rows[0];
  } catch (error: any) {
    if (error.code === "23505") {
      throw new AppError(409, "Email already registered");
    }

    throw error;
  }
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
      // throw new Error("Invalid Email or Password")
      throw new AppError(401, "Invalid Email or Password");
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

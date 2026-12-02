import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import { jwtHelper } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelper";
import { IUser } from "./auth.interface";



const signup = async (payload: IUser) => {
  const { name, email, password} = payload;

  const userRole = payload.role ?? "attendee";
  
// console.log("Full Payload:", payload);
// console.log("Payload Role:", payload.role);
// console.log("Final User Role:", userRole);
  const hashPassword = await passwordHelpers.hashPassword(password);

  const result = await pool.query(
    `
    INSERT INTO users(name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email,role, created_at, updated_at
    `,
    [name, email, hashPassword, userRole],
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
  const user = isUserExists.rows[0];

  //   console.log(user,"user");
  if (
    !user ||
    !(await passwordHelpers.comparePassword(password, user.password))
  ) {
    // throw new Error("Invalid Email or Password")
    throw new AppError(401, "Invalid Email or Password");
  }

  const token = jwtHelper.generateToken({
    id: user.id,
    // name:user.name,
    // email:user.email,
    role: user?.role,
  });

  delete user.password;

  // console.log(token,"token");
  return { user, token };
};

export const authService = {
  signup,
  login,
};

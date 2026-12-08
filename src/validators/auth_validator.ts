import { z } from "zod";
export const registerSchema = z.object({
name: z.string().min(3, "Name is required and must be at least 3 characters long"),
email: z.string().email("Invalid email address"),
password: z.string().min(10, "Password must be at least 10 characters long"), //use object to validate the password and make sure it is at least 10 characters long and contains at least one uppercase letter, one lowercase letter, one number and one special character
role: z.enum(["user", "employer"]), // Role can be either "user" or "employer" and is required and it is array of strings
});



export const loginSchema = z.object({
email:z.string().email("Invalid email address or password"),
password:z.string().min(10,"Invalid email address or password"),
})

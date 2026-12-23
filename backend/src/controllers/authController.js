import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import {AppError,asyncHandler,send} from '../utils/errors.js';

function issue(res,user){
 const secret = process.env.JWT_ACCESS_SECRET;
 if (!secret || secret.length < 24) throw new AppError('Server authentication is not configured. Set JWT_ACCESS_SECRET in backend/.env and restart the API.', 503);
 const token=jwt.sign({sub:String(user._id),role:user.role},secret,{expiresIn:process.env.JWT_ACCESS_EXPIRES||'1d'});
 res.cookie('accessToken',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:86400000});
 return {id:user._id,name:user.name,email:user.email,role:user.role};
}
export const register=asyncHandler(async(req,res)=>{
 const {name,email,password,phone,role,businessName}=req.body;
 if(await User.exists({email:email.toLowerCase()}))throw new AppError('Email already registered',409);
 const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12),phone,role});
 if(role==='PROVIDER'){
  if(!businessName) { await User.findByIdAndDelete(user._id); throw new AppError('Business name is required for provider registration'); }
  await Provider.create({user:user._id,businessName});
 }
 send(res,{user:issue(res,user)},'Account created',201);
});
export const login=asyncHandler(async(req,res)=>{
 const email = String(req.body.email || '').trim().toLowerCase();
 const user=await User.findOne({email}).select('+passwordHash');
 if(!user||!(await bcrypt.compare(req.body.password,user.passwordHash)))throw new AppError('Invalid email or password',401);
 if(user.status!=='ACTIVE')throw new AppError('Account suspended',403);
 send(res,{user:issue(res,user)},'Signed in');
});
export const me=asyncHandler(async(req,res)=>send(res,{user:req.user}));
export const logout=asyncHandler(async(req,res)=>{res.clearCookie('accessToken',{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'});send(res,null,'Signed out');});

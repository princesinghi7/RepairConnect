import 'dotenv/config';import http from 'node:http';import {Server} from 'socket.io';import jwt from 'jsonwebtoken';
import app from './app.js';import {connectDB} from './config/db.js';import Message from './models/Message.js';import Booking from './models/Booking.js';import Provider from './models/Provider.js';
const server=http.createServer(app);
const io=new Server(server,{cors:{origin:process.env.CLIENT_URL?.split(',')||'http://localhost:5173',credentials:true}});
io.use((socket,next)=>{try{const token=socket.handshake.auth?.token;if(!token)throw new Error();socket.user=jwt.verify(token,process.env.JWT_ACCESS_SECRET);next();}catch{next(new Error('Unauthorized'));}});
io.on('connection',socket=>{
 socket.join(`user:${socket.user.sub}`);
 socket.on('message:send',async(payload,ack)=>{
  try{
   if(typeof payload?.bookingId!=='string'||typeof payload?.recipientId!=='string'||!payload?.body?.trim())throw new Error('Invalid message');
   const booking=await Booking.findById(payload.bookingId).populate('provider');
   if(!booking)throw new Error('Booking not found');
   const provider=await Provider.findById(booking.provider._id);
   const customerId=String(booking.customer),providerUserId=String(provider.user);
   const senderId=String(socket.user.sub),recipientId=String(payload.recipientId);
   if(![customerId,providerUserId].includes(senderId)||![customerId,providerUserId].includes(recipientId)||senderId===recipientId||![customerId,providerUserId].includes(recipientId))throw new Error('Not authorized for this booking conversation');
   const msg=await Message.create({booking:payload.bookingId,sender:socket.user.sub,recipient:payload.recipientId,body:payload.body.trim().slice(0,3000)});
   io.to(`user:${payload.recipientId}`).emit('message:new',msg);ack?.({success:true,data:msg});
  }catch(e){ack?.({success:false,message:e.message});}
 });
});
app.set('io',io);
const port=process.env.PORT||5000;
connectDB().then(()=>server.listen(port,()=>console.log(`RepairConnect API listening on http://localhost:${port}/api/v1`))).catch(err=>{console.error('Could not start RepairConnect API. Check that MongoDB is running and MONGODB_URI in backend/.env is correct.');console.error(err.message);process.exit(1);});

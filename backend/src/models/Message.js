import mongoose from 'mongoose';
const schema=new mongoose.Schema({booking:{type:mongoose.Schema.Types.ObjectId,ref:'Booking',required:true,index:true},sender:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},recipient:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},body:{type:String,required:true,maxlength:3000},readAt:Date},{timestamps:true});
export default mongoose.model('Message',schema);

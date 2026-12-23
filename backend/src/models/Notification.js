import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},title:String,body:String,kind:String,entityId:mongoose.Schema.Types.ObjectId,readAt:Date},{timestamps:true});
export default mongoose.model('Notification',schema);

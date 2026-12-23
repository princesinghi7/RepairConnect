import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 booking:{type:mongoose.Schema.Types.ObjectId,ref:'Booking',required:true,index:true},
 provider:{type:mongoose.Schema.Types.ObjectId,ref:'Provider',required:true},
 inspectionFeePaise:{type:Number,min:0,default:0},laborPaise:{type:Number,min:0,required:true},
 materialPaise:{type:Number,min:0,default:0},additionalPaise:{type:Number,min:0,default:0},
 discountPaise:{type:Number,min:0,default:0},taxPaise:{type:Number,min:0,default:0},
 totalPaise:{type:Number,min:0,required:true}, description:{type:String,required:true},
 estimatedHours:{type:Number,min:1}, decision:{type:String,enum:['PENDING','ACCEPTED','REJECTED'],default:'PENDING'}
},{timestamps:true});
export default mongoose.model('Quote',schema);

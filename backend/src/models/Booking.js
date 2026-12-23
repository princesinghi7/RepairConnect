import mongoose from 'mongoose';
const statuses=['PENDING','ACCEPTED','REJECTED','QUOTE_SENT','QUOTE_ACCEPTED','CONFIRMED','PROVIDER_ON_THE_WAY','IN_PROGRESS','COMPLETION_REQUESTED','COMPLETED','CANCELLED','DISPUTED'];
const schema=new mongoose.Schema({
 customer:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 provider:{type:mongoose.Schema.Types.ObjectId,ref:'Provider',required:true,index:true},
 category:{type:mongoose.Schema.Types.ObjectId,ref:'ServiceCategory',required:true},
 scheduledAt:{type:Date,required:true}, address:{type:String,required:true}, problemDescription:{type:String,required:true,maxlength:2000},
 status:{type:String,enum:statuses,default:'PENDING',index:true},
 acceptedQuote:{type:mongoose.Schema.Types.ObjectId,ref:'Quote',default:null}
},{timestamps:true});
schema.index({provider:1,status:1,scheduledAt:1});
export default mongoose.model('Booking',schema);

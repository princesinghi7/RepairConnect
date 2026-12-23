import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,unique:true},
  businessName:{type:String,required:true,trim:true}, bio:{type:String,maxlength:1200},
  categories:[{type:mongoose.Schema.Types.ObjectId,ref:'ServiceCategory'}],
  experienceYears:{type:Number,min:0,max:60,default:0}, startingPricePaise:{type:Number,min:0,default:0},
  verificationStatus:{type:String,enum:['NOT_SUBMITTED','PENDING','UNDER_REVIEW','APPROVED','REJECTED','RESUBMISSION_REQUIRED'],default:'NOT_SUBMITTED'},
  location:{type:{type:String,enum:['Point'],default:'Point'},coordinates:{type:[Number],default:[73.1812,22.3072]}},
  serviceRadiusKm:{type:Number,default:15,min:1,max:100}, averageRating:{type:Number,default:0}, reviewCount:{type:Number,default:0},
  available:{type:Boolean,default:true}, photoUrl:String
},{timestamps:true});
schema.index({location:'2dsphere'});
schema.index({categories:1,verificationStatus:1,averageRating:-1});
export default mongoose.model('Provider',schema);

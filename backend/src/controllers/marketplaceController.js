import Provider from '../models/Provider.js';
import ServiceCategory from '../models/ServiceCategory.js';
import {asyncHandler,send} from '../utils/errors.js';

const DEFAULT_CATEGORIES = [
  'Electrician', 'Plumber', 'AC Repair', 'Appliance Repair', 'Carpenter',
  'Painter', 'Cleaning', 'RO & Water Purifier', 'Pest Control', 'Home Maintenance',
];

export const categories=asyncHandler(async(req,res)=>{
 for (const name of DEFAULT_CATEGORIES) {
  await ServiceCategory.updateOne(
   {name},
   {$setOnInsert:{name,slug:name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}},
   {upsert:true}
  );
 }
 send(res,await ServiceCategory.find({active:true}).sort('name'));
});
export const providers=asyncHandler(async(req,res)=>{
 const {category,lat,lng,radius=15000,minRating,sort='rating',q}=req.query;
 const filter={verificationStatus:'APPROVED',available:true};
 if(category)filter.categories=category;
 if(minRating)filter.averageRating={$gte:Number(minRating)};
 if(q){const escaped=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');filter.$or=[{businessName:{$regex:escaped,$options:'i'}},{bio:{$regex:escaped,$options:'i'}}];}
 let query=Provider.find(filter).populate('user','name').populate('categories','name');
 if(lat&&lng)query=query.find({location:{$near:{$geometry:{type:'Point',coordinates:[Number(lng),Number(lat)]},$maxDistance:Math.min(Number(radius),100000)}}});
 else if(sort==='price')query=query.sort({startingPricePaise:1});
 else query=query.sort({averageRating:-1,reviewCount:-1});
 const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(30,Number(req.query.limit)||12);
 const [items,total]=await Promise.all([query.skip((page-1)*limit).limit(limit),Provider.countDocuments(filter)]);
 send(res,{items,total,page,pages:Math.ceil(total/limit)});
});
export const getProvider=asyncHandler(async(req,res)=>{
 const provider=await Provider.findOne({_id:req.params.id,verificationStatus:'APPROVED',available:true}).populate('user','name').populate('categories','name');
 if(!provider) return res.status(404).json({success:false,message:'Professional not found or not currently available'});
 send(res,{provider});
});
export const myProvider=asyncHandler(async(req,res)=>send(res,{provider:await Provider.findOne({user:req.user._id}).populate('categories')}));
export const updateProvider=asyncHandler(async(req,res)=>{
 const allowed=['businessName','bio','categories','experienceYears','startingPricePaise','location','serviceRadiusKm','available','photoUrl'];
 const update={};for(const key of allowed)if(req.body[key]!==undefined)update[key]=req.body[key];
 if(update.location && (update.location.type!=='Point'||!Array.isArray(update.location.coordinates)||update.location.coordinates.length!==2))return res.status(422).json({success:false,message:'Location must be GeoJSON Point'});
 const provider=await Provider.findOneAndUpdate({user:req.user._id},{$set:update},{new:true,runValidators:true}).populate('categories');
 send(res,{provider});
});

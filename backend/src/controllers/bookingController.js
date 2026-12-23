import Booking from '../models/Booking.js';
import Provider from '../models/Provider.js';
import Quote from '../models/Quote.js';
import {AppError,asyncHandler,send} from '../utils/errors.js';

export const createBooking=asyncHandler(async(req,res)=>{
 const {providerId,category,scheduledAt,address,problemDescription}=req.body;
 if(!providerId||!category||!scheduledAt||!address?.trim()||!problemDescription?.trim()) throw new AppError('Please complete all service request details',422);
 const provider=await Provider.findOne({_id:providerId,verificationStatus:'APPROVED',available:true});
 if(!provider)throw new AppError('This professional is not currently bookable',400);
 if(!provider.categories.some(id=>String(id)===String(category))) throw new AppError('This professional does not offer the selected category',400);
 const date=new Date(scheduledAt);
 if(Number.isNaN(date.getTime())||date<=new Date()) throw new AppError('Choose a future date and time',422);
 const booking=await Booking.create({customer:req.user._id,provider:provider._id,category,scheduledAt:date,address:address.trim(),problemDescription:problemDescription.trim()});
 const io=req.app.get('io');io?.to(`user:${provider.user}`).emit('booking:new',{bookingId:booking._id});
 send(res,{booking},'Booking request sent',201);
});
export const listBookings=asyncHandler(async(req,res)=>{
 const filter=req.user.role==='CUSTOMER'?{customer:req.user._id}:req.user.role==='PROVIDER'?{provider:await Provider.findOne({user:req.user._id}).then(p=>p?._id)}:{};
 if(req.query.status)filter.status=req.query.status;
 const bookings=await Booking.find(filter).populate('customer','name').populate({path:'provider',populate:{path:'user',select:'name'}}).populate('category','name').sort('-createdAt');
 send(res,{bookings});
});
export const updateStatus=asyncHandler(async(req,res)=>{
 const booking=await Booking.findById(req.params.id).populate('provider');
 if(!booking)throw new AppError('Booking not found',404);
 const isCustomer=booking.customer.equals(req.user._id),isProvider=booking.provider.user.equals(req.user._id);
 if(!isCustomer&&!isProvider&&req.user.role!=='ADMIN')throw new AppError('Forbidden',403);
 const transitions={
 PENDING:{provider:['ACCEPTED','REJECTED'],customer:['CANCELLED']},
 ACCEPTED:{provider:['QUOTE_SENT'],customer:['CANCELLED']},
 QUOTE_SENT:{customer:['QUOTE_ACCEPTED','CANCELLED']},
 QUOTE_ACCEPTED:{provider:['CONFIRMED']},
 CONFIRMED:{provider:['PROVIDER_ON_THE_WAY','IN_PROGRESS'],customer:['CANCELLED']},
 PROVIDER_ON_THE_WAY:{provider:['IN_PROGRESS']},
 IN_PROGRESS:{provider:['COMPLETION_REQUESTED']},
 COMPLETION_REQUESTED:{customer:['COMPLETED']}
 };
 const actor=isProvider?'provider':isCustomer?'customer':'admin';
 const allowed=(transitions[booking.status]?.[actor]||[]).includes(req.body.status);
 if(!allowed&&req.user.role!=='ADMIN')throw new AppError('Invalid booking status transition',409);
 booking.status=req.body.status;await booking.save();
 req.app.get('io')?.to(`user:${booking.customer}`).emit('booking:updated',{bookingId:booking._id,status:booking.status});
 req.app.get('io')?.to(`user:${booking.provider.user}`).emit('booking:updated',{bookingId:booking._id,status:booking.status});
 send(res,{booking});
});
export const createQuote=asyncHandler(async(req,res)=>{
 const booking=await Booking.findById(req.params.id).populate('provider');
 if(!booking||!booking.provider.user.equals(req.user._id))throw new AppError('Booking not found',404);
 if(!['ACCEPTED','QUOTE_SENT'].includes(booking.status))throw new AppError('Booking is not ready for a quote',409);
 const fields=['inspectionFeePaise','laborPaise','materialPaise','additionalPaise','discountPaise','taxPaise'];
 const amount={};for(const f of fields)amount[f]=Math.max(0,Math.round(Number(req.body[f]||0)));
 const totalPaise=amount.inspectionFeePaise+amount.laborPaise+amount.materialPaise+amount.additionalPaise+amount.taxPaise-amount.discountPaise;
 if(totalPaise<0)throw new AppError('Quote total cannot be negative');
 const quote=await Quote.create({booking:booking._id,provider:booking.provider._id,...amount,totalPaise,description:req.body.description,estimatedHours:req.body.estimatedHours});
 booking.status='QUOTE_SENT';await booking.save();send(res,{quote},'Quotation sent',201);
});
export const decideQuote=asyncHandler(async(req,res)=>{
 const booking=await Booking.findById(req.params.id);
 if(!booking||!booking.customer.equals(req.user._id))throw new AppError('Booking not found',404);
 if(booking.status!=='QUOTE_SENT')throw new AppError('No pending quotation',409);
 const quote=await Quote.findOne({_id:req.body.quoteId,booking:booking._id,decision:'PENDING'});
 if(!quote)throw new AppError('Quotation not found',404);
 quote.decision=req.body.decision;await quote.save();
 booking.status=req.body.decision==='ACCEPTED'?'QUOTE_ACCEPTED':'ACCEPTED';
 if(req.body.decision==='ACCEPTED')booking.acceptedQuote=quote._id;
 await booking.save();send(res,{booking,quote});
});

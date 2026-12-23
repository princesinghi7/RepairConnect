import Booking from '../models/Booking.js';import Review from '../models/Review.js';import Provider from '../models/Provider.js';import {AppError,asyncHandler,send} from '../utils/errors.js';
export const createReview=asyncHandler(async(req,res)=>{
 const booking=await Booking.findById(req.body.bookingId);
 if(!booking||!booking.customer.equals(req.user._id))throw new AppError('Booking not found',404);
 if(booking.status!=='COMPLETED')throw new AppError('Only completed bookings can be reviewed',409);
 if(await Review.exists({booking:booking._id}))throw new AppError('Review already submitted',409);
 const review=await Review.create({booking:booking._id,customer:req.user._id,provider:booking.provider,rating:req.body.rating,comment:req.body.comment});
 const all=await Review.find({provider:booking.provider});
 await Provider.findByIdAndUpdate(booking.provider,{averageRating:all.reduce((s,r)=>s+r.rating,0)/all.length,reviewCount:all.length});
 send(res,{review},'Review submitted',201);
});

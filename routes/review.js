const express=require('express');
const router=express.Router({mergeParams:true});

const wrapAsync=require('../utils/wrapAsync');
const ExpressError=require('../utils/ExpressError');
const {listingSchema,reviewSchema}=require('../schema');
const Review=require('../models/review')
const Listing=require('../models/listing')
const methodOverride=require('method-override')


const validateReview=(req,res,next)=>{
  let {error}=reviewSchema.validate(req.body);
  if(error){
  let errMsg = error.details.map(el => el.message).join(", ");
  return next(new ExpressError(400, errMsg));
}
else{
    next();
  }

}


//REVIEWS

//POST Review-Route
router.post('/',validateReview,wrapAsync(async(req,res)=>{
  let listing=await Listing.findById(req.params.id);
  let newReview=new Review(req.body.review);

  listing.reviews.push(newReview);
   await newReview.save();
   await listing.save();

   console.log("New Review Saved");

   const {id}=req.params;
   res.redirect(`/listings/${id}`);

}))

//DELETE review-Route
router.delete("/:reviewId",async(req,res)=>{
  let {id,reviewId}=req.params;
  await Listing.findByIdAndUpdate(id, {$pull: {reviews:reviewId}});

  await Review.findByIdAndDelete(reviewId);
  res.redirect(`/listings/${id}`);
  
})

module.exports=router;

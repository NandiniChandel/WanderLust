const express=require('express');
const router=express.Router();


const wrapAsync=require('../utils/wrapAsync');
const ExpressError=require('../utils/ExpressError');
const {listingSchema,reviewSchema}=require('../schema');
const Review=require('../models/review')
const Listing=require('../models/listing')
const methodOverride=require('method-override')

const validateListing=(req,res,next)=>{
  let {error}=listingSchema.validate(req.body);
  if(error){
  let errMsg = error.details.map(el => el.message).join(", ");
  return next(new ExpressError(400, errMsg));
}
else{
    next();
  }
}


//INDEX ROUTE
router.get('/',wrapAsync(async(req,res)=>{
  const allListings=await Listing.find({});
  res.render('listings/index',{allListings})
  
}))


//NEW ROUTE
router.get('/new',(req,res)=>{
  res.render("listings/new")

})

//SHOW ROUTE
router.get('/:id',wrapAsync(async(req,res)=>{

  const {id}=req.params;
  const listing=await Listing.findById(id).populate("reviews");
  res.render('listings/show',{listing});

}))

//CREATE ROUTE
router.post('/',validateListing,wrapAsync(async(req,res,next)=>{
  let listing=req.body.listing;
  const newListing=new Listing(listing);
  await newListing.save();
  res.redirect('/listings')


}))

//EDIT ROUTE
router.get('/:id/edit',wrapAsync(async(req,res)=>{
  const {id}=req.params;
  const listing=await Listing.findById(id);
  res.render('listings/edit',{listing})

}))

//UPDATE ROUTE
router.put('/:id',validateListing,wrapAsync(async(req,res)=>{
  const {id}=req.params;
  
  //spread Opeartor useCase
  await Listing.findByIdAndUpdate(id,{...req.body.listing})
  res.redirect(`${id}`)

}))

//DELETE ROUTE
router.delete('/:id',wrapAsync(async(req,res)=>{
  const {id}=req.params;
  await Listing.findByIdAndDelete(id);
  res.redirect('/listings');
}))

module.exports=router;
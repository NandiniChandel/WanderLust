const express=require('express');
const app=express();

const path=require('path');
const mongoose=require('mongoose');
const Listing=require('./models/listing')
const methodOverride=require('method-override')
const ejsMate=require('ejs-mate')
const wrapAsync=require('./utils/wrapAsync')
const ExpressError=require('./utils/ExpressError');
const joi=require('joi')
const {listingSchema,reviewSchema}=require('./schema.js')
const Review=require('./models/review')
const listings=require('./routes/listing.js')
const reviews=require('./routes/review.js')


//Database-Connection

const MONGO_URL='mongodb://127.0.0.1:27017/wanderlust'
main()
  .then(()=>{console.log("Database Connected successfully")})
  .catch(err => console.log(err));

async function main() {
  await mongoose.connect(MONGO_URL);
}





app.set('view engine','ejs');
app.set("views",path.join(__dirname,"views"));



app.use(express.static(path.join(__dirname,"public")))
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(methodOverride('_method'))
app.engine('ejs',ejsMate)



app.get('/',(req,res)=>{
  res.send("Hi I'm Root");
})

app.use('/listings',listings)
app.use('/listings/:id/reviews',reviews);






// app.get("/testListing",async(req,res)=>{
//   let sampleListing=new Listing({
//     title:"My Home",
//     description:"By the beach",
//     price:12000,
//     location:"Sirsaganj",
//     country:"India"
//   })

//   await sampleListing.save();
//   console.log("Sample saved");
//   res.send("Successfully testing Done!!")
// })



// Catch-all for routes that don’t match anything
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
  console.log("Throwing Error!");
  const { statusCode = 500 } = err;
  const message = err.message || "Something went wrong!!";
  res.status(statusCode).render('error', { message, statusCode });
});




const PORT=8080;
app.listen(PORT,()=>{
  console.log(`Successfully running at http://localhost:${PORT}`)
})
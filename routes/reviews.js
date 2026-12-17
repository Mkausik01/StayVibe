const express= require("express");
const router= express.Router({mergeParams: true}); //mergeparams is used because the :id is only under app.js scope
const wrapAsync= require("../utils/wrapAsync.js");
const ExpressError= require("../utils/ExpressError.js");
const {reviewSchema}= require("../schema.js");
const Review= require("../models/review.js");
const Listing= require("../models/listing.js");
const { isLoggedIn, isreviewAuthor } = require("../middleware.js");
const reviewController= require("../controllers/reviews.js");

const validateReview = (req,res,next)=>{
    let {error}= reviewSchema.validate(req.body);
    if(error){
        throw new ExpressError(400, error);
    }else{
        next();
    }
};

//Reviews 
//(POST)Route
router.post("/", isLoggedIn,validateReview, wrapAsync(reviewController.create));
//(Delete)Route
router.delete("/:reviewId", isLoggedIn, isreviewAuthor,wrapAsync(reviewController.delete));

module.exports= router;
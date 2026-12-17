const express= require("express");
const router= express.Router();
const wrapAsync= require("../utils/wrapAsync.js");
const ExpressError= require("../utils/ExpressError.js");
const {listingSchema}= require("../schema.js");
const Listing= require("../models/listing.js");
const {isLoggedIn, isOwner}= require("../middleware.js");
const listingController= require("../controllers/listings.js");
const multer= require('multer');
const {storage}= require('../cloudConfig.js');
const upload= multer({storage});

const validateListing = (req,res,next)=>{
    let {error}= listingSchema.validate(req.body);
    if(error){
        throw new ExpressError(400, error);
    }else{
        next();
    }
};

//Search based on city
router.get("/search", listingController.search);
//index route
router.get("/", wrapAsync(listingController.index));
//New Route
router.get("/new", isLoggedIn ,listingController.newroute);
//Create Route(new)
router.post("/",isLoggedIn, upload.single("listing[image]"), validateListing,wrapAsync(listingController.create));
//Edit Route
router.get("/:id/edit", isLoggedIn, isOwner,wrapAsync(listingController.edit));
//Update Route
router.put("/:id", isLoggedIn, isOwner, upload.single("listing[image]"),validateListing, wrapAsync(listingController.update));
//show route
router.get("/:id", wrapAsync(listingController.show));
//Delete Route
router.delete("/:id", isLoggedIn, isOwner,wrapAsync(listingController.delete));

module.exports = router;
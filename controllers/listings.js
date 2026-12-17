const Listing= require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken= process.env.MAP_TOKEN;
const geocodingClint = mbxGeocoding({ accessToken: mapToken });

//Search icon
module.exports.search=async(req,res)=>{
    let {city}= req.query;
    let listings= await Listing.find({
        location: {$regex: city, $options:"i"}  //$regex: searches for the entered city within the location field and $regex: searches for the entered city within the location field.
    });
    if (listings.length === 0) {
        req.flash("error", `No listings available in ${city}!`);
        return res.redirect("/listings");
    }
    res.render("listings/index.ejs",{
        allListings: listings,
        searchCity: city
    });
}
//index route
module.exports.index=async (req,res)=>{
    const allListings= await Listing.find({});
    res.render("listings/index.ejs",{allListings});
}
//New Route
module.exports.newroute=(req,res)=>{
    res.render("listings/new.ejs");
}
//Create Route(new)
module.exports.create=async (req,res)=>{
    let response= await geocodingClint
        .forwardGeocode({
            query: req.body.listing.location,
            limit:1,
        })
        .send();
    
    let url= req.file.path;
    let filename= req.file.filename;
    const newListing= new Listing(req.body.listing);
    newListing.owner= req.user._id;
    newListing.image= {url, filename};
    newListing.geometry= response.body.features[0].geometry;

    await newListing.save();

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
}
//Edit Route
module.exports.edit=async(req,res)=>{
    let {id}=req.params;
    const listing= await Listing.findById(id);
    if(!listing){
        req.flash("error", "Listing doesnot exist!");
        return res.redirect("/listings");
    }
    res.render("listings/edit.ejs",{listing});
}
//Update Route
module.exports.update=async(req,res)=>{
    let {id}=req.params;
    let response = await geocodingClint
        .forwardGeocode({
            query: req.body.listing.location,
            limit: 1,
        })
        .send();
    const listing= await Listing.findByIdAndUpdate(id,{...req.body.listing});
    listing.geometry = response.body.features[0].geometry;
    if(typeof req.file != "undefined"){
        let url= req.file.path;
        let filename= req.file.filename;
        listing.image= {url, filename};
    }
    await listing.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
}
//show route
module.exports.show=async(req,res)=>{
    let {id}=req.params;
    const listing= await Listing.findById(id).populate({path:"reviews", populate:{path:"author"}}).populate("owner");
    if(!listing){
        req.flash("error", "Listing doesnot exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listing});
}
//Delete Route
module.exports.delete=async(req,res)=>{
    let {id}=req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
}
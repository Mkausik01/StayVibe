if(process.env.NODE_ENV != "production"){
    require('dotenv').config();
}

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express= require("express");
const app= express();
const path= require("path");
const mongoose = require("mongoose");
const methodOverride= require("method-override");
const ejsmate= require("ejs-mate");
const ExpressError= require("./utils/ExpressError.js");
const session= require("express-session");
const MongoStore = require('connect-mongo').default;
const flash= require("connect-flash");
const passport= require("passport");
const LocalStrategy= require("passport-local");
const User= require("./models/user.js");

const listingsRouter= require("./routes/listings.js");
const reviewsRouter= require("./routes/reviews.js");
const userRouter= require("./routes/users.js");

app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsmate);
app.use(express.static(path.join(__dirname, "/public")));

const dbUrl= process.env.ATLASDB_URL;

main().then(()=>{
    console.log("connection working");
}).catch(err=>{
    console.log(err);
})
async function main() {
    await mongoose.connect(dbUrl);
}
const store= MongoStore.create({
    mongoUrl: dbUrl,
    crypto:{
        secret: process.env.SECRET,
    },
    touchAfter: 24*3600,
});

store.on("error", ()=>{
    console.log("Error in Mongo Session Store",err);
})

const sessionOptions= {
    store,
    secret : process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 *24 *60 *60 *1000,
        maxAge: 7 *24 *60 *60 *1000,
        httpOnly: true
    },
};

// app.get("/",(req,res)=>{
//     res.send("Hey there i am root!");
// });

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());  //pbkdf2 hashing algorithm is used in passport
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser()); //serialize keeps the user loggedin when session is created
passport.deserializeUser(User.deserializeUser());// deserialize happens when session is ended

app.use((req,res,next)=>{
    res.locals.success= req.flash("success");
    res.locals.error= req.flash("error");
    res.locals.currUser= req.user;
    next();
});

app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/",userRouter);

app.all("/{*splat}",(req,res,next)=>{
    next(new ExpressError(404, "Page Not Found!"));
});

app.use((err,req,res,next)=>{
    let {statuscode=500,message="Something Went Wrong!"}= err;
    res.status(statuscode).render("error.ejs", {message});
});

app.listen(8080,()=>{
    console.log("server is working");
});

const express= require("express");
const wrapAsync = require("../utils/wrapAsync");
const router= express.Router();
const User= require("../models/user.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userscontroller= require("../controllers/users.js");

router.get("/signup", userscontroller.signupform);

router.post("/signup", wrapAsync(userscontroller.signuppost));

router.get("/login", userscontroller.loginform);

router.post("/login",saveRedirectUrl, passport.authenticate("local", {failureRedirect: '/login', failureFlash:true}), wrapAsync(userscontroller.loginpost));

router.get("/logout", userscontroller.logout);

module.exports= router;
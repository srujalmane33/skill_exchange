const express = require("express");
const Router = express.Router();
const { RegisterUser, loginUser } = require("../controllers/authControllers.js");
const { authLimiter } = require("../middleware/rateLimiter.js");

// Apply stricter rate limits to auth routes
Router.post("/register", authLimiter, RegisterUser);
Router.post("/login", authLimiter, loginUser);

module.exports = Router;
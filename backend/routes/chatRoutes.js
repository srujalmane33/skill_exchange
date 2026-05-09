const express = require("express");
const Router = express.Router();
const { getChatMessages } = require("../controllers/chatControllers.js");
const { protect } = require("../middleware/authMiddleware.js");

Router.get("/:friendId", protect, getChatMessages);

module.exports = Router;

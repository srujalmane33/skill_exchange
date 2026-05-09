const express = require("express");
const Router = express.Router();
const {
    getProfile,
    updateProfile,
    getUserById,
    searchUsers,
    getMatches,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    getConnections
} = require("../controllers/userControllers.js");
const { protect } = require("../middleware/authMiddleware.js");

// Specific routes first to avoid catching by :id
Router.get("/search", searchUsers);
Router.get("/match", protect, getMatches);
Router.get("/connections", protect, getConnections);

Router.get("/profile", protect, getProfile);
Router.put("/profile", protect, updateProfile);

// Connection Request Routes
Router.post("/request/:id", protect, sendFriendRequest);
Router.post("/request/:id/accept", protect, acceptFriendRequest);
Router.post("/request/:id/reject", protect, rejectFriendRequest);

Router.get("/:id", getUserById);

module.exports = Router;

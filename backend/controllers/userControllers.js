const User = require("../models/User.js");
const { emitToUser } = require("../socket.js");

const publicUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    skillOffered: user.skillOffered,
    skillWanted: user.skillWanted,
    xp: user.xp
});

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.skillOffered = req.body.skillOffered || user.skillOffered;
            user.skillWanted = req.body.skillWanted || user.skillWanted;

            // Update password if provided
            if (req.body.password) {
                const bcrypt = require("bcrypt");
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(req.body.password, salt);
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                skillOffered: updatedUser.skillOffered,
                skillWanted: updatedUser.skillWanted,
                xp: updatedUser.xp,
            });
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Public
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password -email");
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Invalid user ID or user not found" });
    }
};

// @desc    Search users by skill
// @route   GET /api/users/search?skill=react
// @access  Public
const searchUsers = async (req, res) => {
    try {
        const { skill } = req.query;
        if (!skill) {
            return res.status(400).json({ message: "Please provide a skill to search" });
        }

        // Case-insensitive regex search for the skill in skillOffered array
        const users = await User.find({
            skillOffered: { $regex: new RegExp(skill, "i") }
        }).select("-password -email");

        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Find matching users (who offer what I want AND want what I offer)
// @route   GET /api/users/match
// @access  Private
const getMatches = async (req, res) => {
    try {
        const currentUser = await User.findById(req.user._id);

        if (!currentUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Find matches based on overlapping skills
        const matches = await User.find({
            _id: { $ne: currentUser._id }, // Exclude the current user
            skillOffered: { $in: currentUser.skillWanted }, // They offer what I want
            skillWanted: { $in: currentUser.skillOffered }  // They want what I offer
        }).select("-password -email");

        res.json(matches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Send a friend request
// @route   POST /api/users/request/:id
// @access  Private
const sendFriendRequest = async (req, res) => {
    try {
        const userToRequest = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!userToRequest) {
            return res.status(404).json({ message: "User not found" });
        }

        if (userToRequest._id.toString() === currentUser._id.toString()) {
            return res.status(400).json({ message: "You cannot send a request to yourself" });
        }

        if (userToRequest.friends.includes(currentUser._id)) {
            return res.status(400).json({ message: "You are already connected" });
        }

        if (userToRequest.friendRequests.includes(currentUser._id)) {
            return res.status(400).json({ message: "Request already sent" });
        }

        userToRequest.friendRequests.push(currentUser._id);
        await userToRequest.save();

        emitToUser(userToRequest._id, "connections:changed", {
            type: "friend-request-received",
            from: publicUser(currentUser),
            message: `${currentUser.name} sent you a connection request`
        });
        emitToUser(currentUser._id, "connections:changed", {
            type: "friend-request-sent",
            to: publicUser(userToRequest),
            message: `Request sent to ${userToRequest.name}`
        });

        res.json({ message: "Request sent successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Accept a friend request
// @route   POST /api/users/request/:id/accept
// @access  Private
const acceptFriendRequest = async (req, res) => {
    try {
        const currentUser = await User.findById(req.user._id);
        const requesterId = req.params.id;

        if (!currentUser.friendRequests.includes(requesterId)) {
            return res.status(400).json({ message: "No request from this user" });
        }

        // Remove from requests, add to friends for both users
        currentUser.friendRequests = currentUser.friendRequests.filter(id => id.toString() !== requesterId);
        currentUser.friends.push(requesterId);
        await currentUser.save();

        const requester = await User.findById(requesterId);
        if (requester) {
            requester.friends.push(currentUser._id);
            await requester.save();

            emitToUser(requester._id, "connections:changed", {
                type: "friend-request-accepted",
                by: publicUser(currentUser),
                message: `${currentUser.name} accepted your connection request`
            });
        }

        emitToUser(currentUser._id, "connections:changed", {
            type: "friend-request-accepted",
            by: requester ? publicUser(requester) : { _id: requesterId },
            message: "Connection request accepted"
        });

        res.json({ message: "Request accepted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reject a friend request
// @route   POST /api/users/request/:id/reject
// @access  Private
const rejectFriendRequest = async (req, res) => {
    try {
        const currentUser = await User.findById(req.user._id);
        const requesterId = req.params.id;

        if (!currentUser.friendRequests.includes(requesterId)) {
            return res.status(400).json({ message: "No request from this user" });
        }

        // Remove from requests
        currentUser.friendRequests = currentUser.friendRequests.filter(id => id.toString() !== requesterId);
        await currentUser.save();

        emitToUser(requesterId, "connections:changed", {
            type: "friend-request-rejected",
            by: publicUser(currentUser),
            message: `${currentUser.name} declined your connection request`
        });
        emitToUser(currentUser._id, "connections:changed", {
            type: "friend-request-rejected",
            by: { _id: requesterId },
            message: "Connection request rejected"
        });

        res.json({ message: "Request rejected" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user's connections and pending requests
// @route   GET /api/users/connections
// @access  Private
const getConnections = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('friends', 'name email skillOffered skillWanted xp')
            .populate('friendRequests', 'name email skillOffered skillWanted xp');

        res.json({
            friends: user.friends,
            friendRequests: user.friendRequests
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    getUserById,
    searchUsers,
    getMatches,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    getConnections
};

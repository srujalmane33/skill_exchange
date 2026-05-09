const Message = require("../models/Message.js");
const User = require("../models/User.js");

const isFriendWith = (user, friendId) => {
    return user.friends.some((id) => id.toString() === friendId.toString());
};

// @desc    Get chat messages with a friend
// @route   GET /api/chats/:friendId
// @access  Private
const getChatMessages = async (req, res) => {
    try {
        const currentUser = await User.findById(req.user._id);
        const friend = await User.findById(req.params.friendId).select("_id name email");

        if (!friend) {
            return res.status(404).json({ message: "Friend not found" });
        }

        if (!isFriendWith(currentUser, friend._id)) {
            return res.status(403).json({ message: "You can only chat with friends" });
        }

        const messages = await Message.find({
            $or: [
                { from: currentUser._id, to: friend._id },
                { from: friend._id, to: currentUser._id }
            ]
        })
            .sort({ createdAt: 1 })
            .limit(100)
            .populate("from", "name")
            .populate("to", "name");

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getChatMessages
};

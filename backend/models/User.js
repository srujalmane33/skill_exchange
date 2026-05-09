const mongoose = require("mongoose");

const uesrSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    skillOffered: [String],
    skillWanted: [String],
    
    xp: {
        type: Number,
        default: 0
    },
    friends: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users"
    }],
    friendRequests: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users"
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model("Users", uesrSchema);
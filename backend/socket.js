const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("./models/User.js");
const Message = require("./models/Message.js");
const { isAllowedOrigin } = require("./config/corsOptions.js");

let io;
const activeUsers = new Map();

const serializeUser = (user) => ({
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    xp: user.xp,
    skillOffered: user.skillOffered || [],
    skillWanted: user.skillWanted || []
});

const getActiveUsers = () => {
    const activeUsersList = Array.from(activeUsers.values()).map(({ user, sockets }) => ({
        ...user,
        connectionCount: sockets.size
    }));
    console.log("activeUsers", activeUsersList);
    return activeUsersList;
};

const broadcastActiveUsers = () => {
    if (io) {
        io.emit("users:active", getActiveUsers());
    }
};

const addActiveUser = (user, socketId) => {
    const userId = user._id;
    const existing = activeUsers.get(userId);

    if (existing) {
        existing.sockets.add(socketId);
        existing.user = user;
        return;
    }

    activeUsers.set(userId, {
        user,
        sockets: new Set([socketId])
    });
};

const removeActiveUser = (userId, socketId) => {
    const existing = activeUsers.get(userId);
    if (!existing) return;

    existing.sockets.delete(socketId);
    if (existing.sockets.size === 0) {
        activeUsers.delete(userId);
    }
};

const isFriendWith = (user, friendId) => {
    return user.friends.some((id) => id.toString() === friendId.toString());
};

const serializeMessage = (message, sender, recipient) => ({
    _id: message._id.toString(),
    from: {
        _id: sender._id.toString(),
        name: sender.name
    },
    to: {
        _id: recipient._id.toString(),
        name: recipient.name
    },
    text: message.text,
    createdAt: message.createdAt
});

const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin(origin, callback) {
                callback(null, isAllowedOrigin(origin));
            },
            methods: ["GET", "POST"]
        }
    });

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token || socket.handshake.query?.token;

            if (!token) {
                return next(new Error("Authentication token required"));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select("-password");

            if (!user) {
                return next(new Error("User not found"));
            }

            socket.user = serializeUser(user);
            next();
        } catch (error) {
            next(new Error("Socket authentication failed"));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.user._id;

        socket.join(`user:${userId}`);
        addActiveUser(socket.user, socket.id);
        broadcastActiveUsers();

        socket.emit("socket:ready", {
            user: socket.user,
            activeUsers: getActiveUsers()
        });

        socket.on("users:get-active", (callback) => {
            if (typeof callback === "function") {
                callback(getActiveUsers());
            }
        });

        socket.on("chat:send", async ({ to, text } = {}, callback) => {
            try {
                const cleanText = typeof text === "string" ? text.trim() : "";

                if (!to || !cleanText) {
                    throw new Error("Message text and recipient are required");
                }

                const [sender, recipient] = await Promise.all([
                    User.findById(userId).select("-password"),
                    User.findById(to).select("-password")
                ]);

                if (!sender || !recipient) {
                    throw new Error("User not found");
                }

                if (!isFriendWith(sender, recipient._id)) {
                    throw new Error("You can only chat with friends");
                }

                const message = await Message.create({
                    from: sender._id,
                    to: recipient._id,
                    text: cleanText
                });
                const payload = serializeMessage(message, sender, recipient);

                io.to(`user:${sender._id.toString()}`).emit("chat:message", payload);
                io.to(`user:${recipient._id.toString()}`).emit("chat:message", payload);

                if (typeof callback === "function") {
                    callback({ ok: true, message: payload });
                }
            } catch (error) {
                if (typeof callback === "function") {
                    callback({ ok: false, message: error.message });
                } else {
                    socket.emit("chat:error", { message: error.message });
                }
            }
        });

        socket.on("disconnect", () => {
            removeActiveUser(userId, socket.id);
            broadcastActiveUsers();
        });
    });

    return io;
};

const emitToUser = (userId, event, payload) => {
    if (!io || !userId) return;
    io.to(`user:${userId.toString()}`).emit(event, payload);
};

module.exports = {
    initSocket,
    emitToUser,
    getActiveUsers
};

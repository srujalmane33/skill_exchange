const express = require("express");
const http = require("http");
const connectDB = require("../backend/config/db.js")
const app = express();
const cors = require("cors");
const authRoutes = require("./routes/authRoutes.js");
const userRouter = require("./routes/userRoutes.js");
const chatRouter = require("./routes/chatRoutes.js");
const { initSocket } = require("./socket.js");
const { globalLimiter } = require("./middleware/rateLimiter.js");

require("dotenv").config();
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json());

// Trust the first proxy (e.g. Render, Vercel, Heroku) so rate limiting works correctly
app.set("trust proxy", 1);

// Apply global rate limiter to all requests
app.use(globalLimiter);


app.get("/", (req, res) => {
    res.send("api is running ");
}
);

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

initSocket(server);

server.listen(PORT, () => {
    console.log("Server running on http://localhost:" + PORT);
});


app.use("/api/auth", authRoutes);
app.use("/api/users", userRouter);
app.use("/api/chats", chatRouter);




connectDB();
// trigger nodemon restart

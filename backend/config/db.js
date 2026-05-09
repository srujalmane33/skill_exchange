const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.MONGO_URL);
        console.log("mongoose connected", connection.host);
    }
    catch (error) {
        console.log("error", error);
        process.exit(1);
    }
};

module.exports = connectDB;
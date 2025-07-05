const mongoose = require("mongoose");
const Admin = require("../models/schemas/Admin");
const bcrypt = require("bcrypt");


const connectDB = async () => {
  try {
    mongoose.connect(process.env.DATABASE_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to the database");

    const adminExisting = await Admin.find();
    if (adminExisting.length === 0) {
      const password = await bcrypt.hash("admin123", 10);
      const admin = new Admin({
        _id: new mongoose.Types.ObjectId("64d5bd3aca0be228afc9e267"),
        mobile: 7869999639,
        password,
      });
      await admin.save();
    } else if (adminExisting[0].deleted) {
      await Admin.findByIdAndUpdate(adminExisting[0]._id, { deleted: false });
    }
  } catch (err) {
    console.error("Database connection failed:", err);
  }
};

module.exports = connectDB;

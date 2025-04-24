const http = require("http");
const mongoose = require("mongoose");
const app = require("./app_express")(mongoose, false);
const Admin = require("./models/schemas/Admin.js");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
dotenv.config();
mongoose.Promise = global.Promise;
const connectDB = async (DATABASE_URL) => {
  try {
    mongoose.set("strictQuery", false);
    await mongoose.connect(DATABASE_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to the database");
    // updateRanksForAllGames()
    let adminExisting = await Admin.find();
    if (adminExisting.length <= 0) {
      const mobile = 9876543210;
      const password = "admin123";
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new Admin({
        _id: new mongoose.Types.ObjectId("64d5bd3aca0be228afc9e267"),
        mobile,
        password: hashedPassword,
      });
      await user.save();
    } else if (adminExisting[0].deleted === true) {
      await Admin.findByIdAndUpdate(adminExisting[0]._id, { deleted: false });
    }
  } catch (err) {
    console.log("Could not connect to the database. Exiting now...", err);
    process.exit();
  }
};
connectDB(process.env.DATABASE_URL);
mongoose.set("useCreateIndex", true);
mongoose.set("debug", false);
mongoose.set("useFindAndModify", false);
const admin = require("./routes/admin.js");
app.use("/", admin);
var api = require("./routes/api.js");
app.use("/api", api);
const phonePay = require("./routes/phonePay.js");
const User = require("./models/schemas/User.js");
const { updateRanksForAllGames } = require("./models/api/FinalScore.js");
app.use("/phonePay", phonePay);
app.set("view engine", "ejs");
const PORT = process.env.PORT || 8080;

app.get("/cicd", (req, res) => {
  res.send("CICD is working fine and the server is up and running. anjali is best coder");
});

app.listen(PORT, "0.0.0.0", function (err) {
  console.log(`Server running at ${process.env.BASE_URL}`);
  console.log("listening on *:" + process.env.PORT);
});
// app.listen(process.env.PORT,"192.168.29.57", function (err) {
//   console.log(`Server running at ${process.env.BASE_URL}`);
//   console.log("listening on *:" + process.env.PORT);
// });

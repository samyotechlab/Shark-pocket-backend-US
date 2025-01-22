const http = require("http");
const mongoose = require("mongoose");
const app = require("./app_express")(mongoose, false);
const Admin = require("./models/schemas/Admin.js");
const bcrypt = require("bcrypt")

mongoose.Promise = global.Promise;
// mongoose
//   .connect(process.env.DATABASE_URL, {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
//   })
//   .then(() => {
//     console.log("Successfully connected to the database");
    
//   })
//   .catch((err) => {
//     console.log("Could not connect to the database. Exiting now...", err);
//     process.exit();
//   });
const connectDB = async (DATABASE_URL) => {
  try {
    mongoose.set("strictQuery", false);
    await mongoose.connect(DATABASE_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    let adminExisting = await Admin.find();
    if (adminExisting.length <= 0) {
      const mobile = 9876543210;
      const password = "admin123";
      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);
      // Create a new user
      const user = new Admin({
        _id: new mongoose.Types.ObjectId("64d5bd3aca0be228afc9e267"),
        mobile,
        password: hashedPassword,
      });
      // Save the user to the database
      await user.save();
      console.log("Admin created successfully..");
    } else if (adminExisting[0].deleted === true) {
      await Admin.findByIdAndUpdate(adminExisting[0]._id, { deleted: false });
      console.log("Admin Update successfully..");
    }
    console.log("Database Connected Successfully..");
  } catch (err) {
    console.log("Could not connect to the database. Exiting now...", err);
    process.exit();
  }
};
connectDB(process.env.DATABASE_URL)
// mongoose.set("useCreateIndex", true);
// mongoose.set("debug", false);
// mongoose.set("useFindAndModify", false);

const admin = require("./routes/admin.js");
app.use("/", admin);

var api = require("./routes/api.js");
app.use("/api", api);

const phonePay = require("./routes/phonePay.js");

app.use("/phonePay", phonePay);

app.set("view engine", "ejs");

// const httpServer = http.createServer(app);

app.listen(process.env.PORT, function (err) {
  console.log(`Server running at ${process.env.BASE_URL}`);
  console.log("listening on *:" + process.env.PORT);
});

// httpServer.listen(process.env.PORT,"192.168.29.57",function (err) {
//     console.log("listening on *:" + process.env.PORT);
//   });
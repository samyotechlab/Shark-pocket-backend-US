const http = require("http");
const mongoose = require("mongoose");
const app = require("./app_express")(mongoose, false);
const Admin = require("./models/schemas/Admin.js");
const bcrypt = require("bcrypt")
const dotenv = require('dotenv')

dotenv.config();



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
const updateUserName=async()=>{


try {
  // Fetch all users
  const users = await User.find({});

  for (const user of users) {
    const firstName = user.name.split(" ")[0];
    const mobileNumber = user.mobile;
    const userId = user._id.toString();
    const creationDate = moment(user.created_at).format("DD"); // Get only the day of the month
    const userName = `${firstName}${mobileNumber.slice(0, 2)}${userId.slice(-2)}${creationDate}`;

    // Update the user with the generated userName
    await User.findByIdAndUpdate(mongoose.Types.ObjectId(user._id), { userName }, { new: true });
    console.log(`Updated user ${user._id} with userName ${userName}`);
  }

  console.log("All users updated successfully");
} catch (error) {
  console.error("Error updating users:", error);
}

}


const connectDB = async (DATABASE_URL) => {
  try {
    mongoose.set("strictQuery", false);
    await mongoose.connect(DATABASE_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // updateUserName()
    // updateRanksForAllGames()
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
mongoose.set("useCreateIndex", true);
mongoose.set("debug", false);
mongoose.set("useFindAndModify", false);

const admin = require("./routes/admin.js");
app.use("/", admin);

var api = require("./routes/api.js");
app.use("/api", api);

const phonePay = require("./routes/phonePay.js");
const User = require("./models/schemas/User.js");
// const { updateRanksForAllGames } = require("./models/api/FinalScore.js");

app.use("/phonePay", phonePay);

app.set("view engine", "ejs");

app.listen(process.env.PORT, function (err) {
  console.log(`Server running at ${process.env.BASE_URL}`);
  console.log("listening on *:" + process.env.PORT);
});

// app.listen(process.env.PORT,"192.168.29.57", function (err) {
//   console.log(`Server running at ${process.env.BASE_URL}`);
//   console.log("listening on *:" + process.env.PORT);
// });

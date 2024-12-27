const http = require("http");
const mongoose = require("mongoose");
const app = require("./app_express")(mongoose, false);

mongoose.Promise = global.Promise;
mongoose
  .connect(process.env.DATABASE_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("Successfully connected to the database");
  })
  .catch((err) => {
    console.log("Could not connect to the database. Exiting now...", err);
    process.exit();
  });
mongoose.set("useCreateIndex", true);
mongoose.set("debug", false);
mongoose.set("useFindAndModify", false);

const admin = require("./routes/admin.js");
app.use("/", admin);

var api = require("./routes/api.js");
app.use("/api", api);

const phonePay = require("./routes/phonePay.js");
app.use("/phonePay", phonePay);

app.set("view engine", "ejs");

const httpServer = http.createServer(app);

// httpServer.listen(process.env.PORT, function (err) {
//   // console.log(`Server running at ${process.env.BASE_URL}`);
//   console.log("listening on *:" + process.env.PORT);
// });

httpServer.listen(process.env.PORT,"192.168.29.57",function (err) {
    console.log("listening on *:" + process.env.PORT);
  });

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const path = require("path");
const dotenv = require("dotenv");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const MongoStore = require("connect-mongo")(session);
const cors = require("cors");
const expressLayouts = require("express-ejs-layouts");
const bcrypt = require("bcrypt");
const connectDB = require("./db/db.js");
const config = require("./config/main.js");

dotenv.config();
const app = express();

// Static Globals
global.__basedir = __dirname;
global.locals = config;

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));
app.use(bodyParser.json({ limit: "50mb" }));
app.use(express.json());
app.use(cookieParser());
app.use("/docs", express.static(path.join(__dirname, "docs")));
app.use("/public", express.static("public"));
app.use((req, res, next) => {
  res.locals = global.locals;
  next();
});
// View Engine
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(expressLayouts);

// Session Setup
const sessionOptions = {
  secret: "Shark Pocket",
  resave: false,
  saveUninitialized: true,
  store: new MongoStore({ mongooseConnection: mongoose.connection }),
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  },
};
app.use(session(sessionOptions));

// Basic Headers Middleware
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  if (req.method === "OPTIONS") {
    res.setHeader(
      "Access-Control-Allow-Headers",
      "X-Requested-With,content-type,Authorization"
    );
  }
  if (req.session?.user?._id) {
    res.locals.user = req.session.user;
  }
  next();
});


connectDB();


// Routes
app.use("/", require("./routes/admin.js"));
app.use("/api", require("./routes/api.js"));
app.use("/phonePay", require("./routes/phonePay.js"));

app.get("/test", (req, res) => {
  res.json({ message: "Server is working" });
});



// Start Server
const PORT = process.env.PORT || 8080;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running at http://localhost:${PORT}`);
});


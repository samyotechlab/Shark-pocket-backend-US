const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const app = express();
const env = require("node-env-file");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const MongoStore = require("connect-mongo")(session);
const moment = require("moment");
const cors = require("cors");

module.exports = function (mongoose) {
  env("./.env");

  app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));
  app.use(cookieParser());
  app.use(bodyParser.json({ limit: "50mb" }));
  app.use("/docs", express.static(path.join(__dirname, "docs")));
  app.use("/public", express.static("public"));
  app.use(express.json())
  // app.get("/layouts/", function (req, res) {
  //   res.render("view", { extractScripts: true });
  // });

  var expressLayouts = require("express-ejs-layouts");
  app.set("views", path.join(__dirname, "views"));
  console.log()
  app.set("view engine", "ejs");
  app.use(expressLayouts);

  var main_config = require("./config/main")(process.env.PORT);
  app.locals = main_config;
  global.base_url = process.env.BASE_URL;
  global.auth_base_url = process.env.BASE_URL + "";
  global.admin_base_url = process.env.BASE_URL + "/";
  global.locals = main_config;
  global.moment = moment;
  global.__dirname = __dirname;
  global.__lang_path = __dirname + "/" + "language/";
  global.trans = require("./helpers/LanguageHelper");

  var dd = new Date();
  var cookieTime = dd.getTime() + 60 * 10e8;
  var session_obj = {
    secret: "Shark Pocket",
    resave: false,
    saveUninitialized: true,
    store: new MongoStore({ mongooseConnection: mongoose.connection }),
    cookie: { expires: new Date(cookieTime), maxAge: cookieTime },
  };
  app.use(session(session_obj));



  app.use(
    cors({
      origin: "*",
      methods: "GET,POST,PUT,DELETE,",
      credentials: true,
    })
  );

  app.use(function (req, res, next) {
    const allowedOrigins = ["*", "http://54.152.32.54:3000"];
    req.headers.lng_code =
      req.headers.lang == undefined || req.headers.lang == ""
        ? "en"
        : req.headers.lang;
    if (typeof req.session.user != "undefined" && req.session.user._id) {
      res.locals.user = req.session.user;
    }
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
    }
    // Website you wish to allow to connect

    // Request methods you wish to allow
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");

    // Request headers you wish to allow
    if (req.method === "OPTIONS")
      res.setHeader(
        "Access-Control-Allow-Headers",
        "X-Requested-With,content-type,Authorization"
      );

    // Set to true if you need the website to include cookies in the requests sent
    // to the API (e.g. in case you use sessions)
    res.setHeader("Access-Control-Allow-Credentials", true);
    next();
  });

  app.use(function (req, res, next) {
    global.currentLang =
      req.headers.lang == undefined || req.headers.lang == ""
        ? "en"
        : req.headers.lang;
    if (typeof req.session.user != "undefined" && req.session.user._id) {
      res.locals.user = req.session.user;
    }
    next();
  });

  return app;
};

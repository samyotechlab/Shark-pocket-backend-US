const { generateKey } = require("../helpers/Util");
const CryptoJS = require("crypto-js");
const User = require("../models/schemas/User");
const mongoose = require("mongoose");

const decryptMiddleware = async (req, res, next) => {

  const { encryptedData, user_id } = req.body;

  console.log("encryptedData",encryptedData)
  console.log("user_id",user_id)

  const userData = await User.findOne({
    _id: mongoose.Types.ObjectId(user_id),
  });

  // const key = generateKey(
  //   userData?.mobile,
  //   userData?.name,
  //   String(userData?.aadhaar),
  //   String(userData?._id)
  // );
  const key  = process.env.API_SECRET_KEY
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, key);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
    console.log("decryptedData",decryptedData)
    req.decryptedData = decryptedData;
    next();
  } catch (error) {
    res.status(500).send({ error: "Decryption failed." });
  }
};

module.exports = decryptMiddleware;

module.exports.staticKeyDecryptionMiddleWare = async (req, res, next) => { 
  const { encryptedData } = req.body;
  const key =process.env.API_SECRET_KEY
  console.log("key=====>",encryptedData)
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, key);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
    console.log("decryptedData",decryptedData)
    req.decryptedData = decryptedData;
    next();
  } catch (error) {
    res.status(500).send({ error: "Decryption failed." });
  }
}

const { generateKey } = require("../helpers/Util");
const CryptoJS = require("crypto-js");
const User = require("../models/schemas/User");
const mongoose = require("mongoose");

const decryptMiddleware = async (req, res, next) => {

  const { encryptedData, user_id } = req.body;
  const userData = await User.findOne({
    _id: mongoose.Types.ObjectId(user_id),
  });

  const key = generateKey(
    userData?.mobile,
    userData?.name,
    String(userData?.aadhaar),
    String(userData?._id)
  );
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, key);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
    req.decryptedData = decryptedData;
    next();
  } catch (error) {
    console.error("Decryption error:", error);
    res.status(500).send({ error: "Decryption failed." });
  }
};

module.exports = decryptMiddleware;

module.exports.staticKeyDecryptionMiddleWare = async (req, res, next) => { 
  const { encryptedData } = req.body;
  const key =process.env.API_SECRET_KEY
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, key);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
    req.decryptedData = decryptedData;
    next();
  } catch (error) {
    console.error("Decryption error:", error);
    res.status(500).send({ error: "Decryption failed." });
  }
}

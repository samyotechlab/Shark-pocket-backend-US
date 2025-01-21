const { generateKey } = require('../helpers/Util');
const CryptoJS = require('crypto-js');

const decryptMiddleware = (req, res, next) => {

    const { encryptedData } = req.body;

  // Securely retrieve these values
  const mobileNumber = "1234567890";
  const username = "johnDoe";
  const aadharNumber = "123456789012";
  const userId = "9876543210";

  const key = generateKey(mobileNumber, username, aadharNumber, userId);

  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, key);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

    req.decryptedData = decryptedData;
    console.log("decryptedData", decryptedData);
    next();
  } catch (error) {
    res.status(500).send({ error: "Decryption failed." });
  }
};

  module.exports = decryptMiddleware;
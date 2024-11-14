const env = process.env;
const mongoose = require("mongoose");
const { default: axios } = require("axios");
const CommonHelper = require("../../helpers/CommonHelper.js");
const UploadHelper = require("../../helpers/UploadHelper");
const userHelper = require("../../helpers/UserHelper");
const AadharDetails = require("../schemas/PanDetails.js");
const UtilJs = require("../../helpers/Util.js");
const User = require("../schemas/User.js");
const ConstantJs = require("../../helpers/Constant.js");
const PanDetails = require("../schemas/PanDetails.js");

const x_client_id = "CF769595CSPGUSE2FDJC73D11MR0";
const x_client_secret =
  "cfsk_ma_prod_67d03cd1b7e4a63723b2540b32ed82ae_6da8d36e";
const pan_url = "https://api.cashfree.com/verification/pan";

module.exports.PanVerifications = async function (req, res, next) {
  console.log("req.body", req.body);
  let verification = req.body.verificationData;
  // verification = JSON.parse(verification);
  const { pan, name, user_id } = verification;
  console.log("pan, name, user_id", pan, name, user_id);
  const options = {
    method: "POST",
    url: pan_url,
    headers: {
      x_client_id: x_client_id,
      x_client_secret: x_client_secret,
      "Content-Type": "application/json",
    },
    data: { pan, name },
  };
  const response = await axios(options);
  if (response) {
    console.log("response.data", response.data);

    if (response.data?.valid === true) {
      const panData = new PanDetails({
        user_id,
        row_data: response.data,
        created_at: moment.utc().valueOf(),
        updated_at: moment.utc().valueOf(),
      });

      const panData2 = await panData.save();
      console.log(panData2, "panData2");

      const userUpdateResult = await User.findOneAndUpdate(
        { _id: mongoose.Types.ObjectId(user_id) },
        { is_pan_verified: 1 }
      );
      console.log("userUpdateResult", userUpdateResult);
      return next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          message: "pan data save successfully",
          data: response.data,
        })
      );
    }
  } else {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "pan data not save successfully ",
      })
    );
  }
};

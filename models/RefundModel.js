const UtilJs = require("../helpers/Util.js");
const ConstantJs = require("../helpers/Constant.js");
const lambda = require("../helpers/AwsLambdaConfig.js");



module.exports.refundAmount = async function (req, next) {
  const id = JSON.parse(req.decryptedData);
  try {
    if (id) {
      const params = {
        FunctionName: "minimumTicketCountRevertBalance",
        InvocationType: "RequestResponse",
        Payload: JSON.stringify({
          game_id: id,
        }),
      };

      const data = await lambda.invoke(params).promise();
      console.log("data", data);
      const responsePayload = JSON.parse(data.Payload);
      next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.successStatus,
          data: responsePayload,
          message: "Amount Refunded Succesfully",
        })
      );
    } else {
      next(
        UtilJs.generateNormalOutput({
          status: ConstantJs.failStatus,
          message: "Game Id not found",
        })
      )
    }
  } catch (error) {
    console.error("Error in Refund amount:", error);
    next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: "Lambda invocation failed",
      })
    )
  }
};

const mongoose  = require('mongoose');
const Bonuswallet  = require('../schemas/BonusWallet.js')
const ConstantJs = require("../../helpers/Constant.js");
const UtilJs = require("../../helpers/Util.js");

// module.exports = {
//     async getById(req, res, callback) {
//         try {
//             const { id } = req.params;
//             const user_id =mongoose.Types.ObjectId(id)
//             const data = await bonuswallet.find({user_id:user_id})
//             if (!data) return callback({ error: 'Data not found' });
//             callback(data);
//         } catch (err) {
//             callback({ error: 'Failed to fetch data', details: err.message });
//         }
//     },
// };

module.exports.GetBonusData = async function (req,res, next) {
  const {id} =req.params

console.log("req.params", req.params);
  console.log("s_data", id);

  try {
    const project = {
      note:1,
      actual_amount: 1,
      gst_amount: 1,
      created_at: 1,
      updated_at: 1,

    };
    Bonuswallet.aggregate(
      [
        {
          $match: {
            user_id: mongoose.Types.ObjectId(id),
          },
        },
        { $project: project },
      ],

      async function (err, data) {
        console.log("data",data)
        if (err) {
          console.error("Error:", err);
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "An error occurred while fetching data",
            })
          );
        }
        if (data && data.length > 0) {
          console.log("data",data)
          const row = data[0]; 
          row.request_raised = moment(row.created_at).format(
            "DD-MM-YYYY hh:mm:ss"
          );
          row.deposite_date = moment(row.updated_at).format(
            "DD-MM-YYYY hh:mm:ss"
          );
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.successStatus,
              message: "Transaction found",
              data:row
            })
          );
        } else {
          return next(
            UtilJs.generateNormalOutput({
              status: ConstantJs.failStatus,
              message: "Transaction not found",
            })
          );
        }
      }
    );
  } catch (error) {
    return next(
      UtilJs.generateNormalOutput({
        status: ConstantJs.failStatus,
        message: trans.lang("message.something_went_wrong"),
      })
    );
  }
};

var express = require("express");
var router = express.Router();
//++++++++++++++++++++++++++++++++++++++++++++++++++++++
var store = require("store");
var axios = require("axios");
var sha256 = require("sha256");
var uniqid = require("uniqid");
var path = process.env.BASE_URL;
const TransactionModel = require("../models/api/Transaction");
const UserModel = require("../models/api/User");
const WalletModel = require("../models/api/Wallet");
const ConstantJs = require("../helpers/Constant");

//++++++++++++++++++++++++++++++++++++++++++++++++++++++
/* GET home page. */
//++++++++++++++++++++++++++++++++++++++++++++++++++++++
// router.get('/', async function (req, res, next) {
//     res.render('index', { page_respond_data: 'Please Pay & Repond From The Payment Gateway Will Come In This Section' });
// });
//++++++++++++++++++++++++++++++++++++++++++++++++++++++
//PAY
//++++++++++++++++++++++++++++++++++++++++++++++++++++++
router.get("/pay/:mti", async function (req, res, next) {
  console.log(req.params.mti, "req-----");

  const transactionData = await TransactionModel.getDataByMerchantTransactioId(
    req.params.mti
  );
  console.log(transactionData, "transactionData-----");

  const userData = await UserModel.getById(transactionData.user_id);
  console.log(userData, "userData");
  //++++++++++++++++++++++++++++++++++++++++++++++++++++++
  //Store IT IN DB ALSO
  //++++++++++++++++++++++++++++++++++++++++++++++++++++++
  let tx_uuid = transactionData.merchant_transaction_id;
  store.set("uuid", { tx: tx_uuid });
  console.log(tx_uuid, "tx_uuid");
  //++++++++++++++++++++++++++++++++++++++++++++++++++++++
  let normalPayLoad = {
    merchantId: ConstantJs.merchantId,
    merchantTransactionId: tx_uuid,
    merchantUserId: ConstantJs.merchantUserId,
    amount: transactionData.transaction_amount * 100,
    // redirectUrl: ConstantJs.redirectUrlTest,
    redirectUrl: ConstantJs.redirectUrlLive,
    redirectMode: "POST",
    // callbackUrl: ConstantJs.callbackUrlTest,
    callbackUrl: ConstantJs.callbackUrlLive,
    mobileNumber: userData.mobile,
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };
  console.log(normalPayLoad, "normalPayLoad");

  let saltKey = ConstantJs.saltKey;
  let saltIndex = ConstantJs.saltIndex;
  //++++++++++++++++++++++++++++++++++++++++++++++++++++++
  let bufferObj = Buffer.from(JSON.stringify(normalPayLoad), "utf8");
  // console.log(bufferObj, "bufferObj");

  let base64String = bufferObj.toString("base64");
  console.log(base64String, "base64String");

  //+++++++++++++++++++++++++++++++++++++++++++++++++++++
  //console.log(base64String)
  //+++++++++++++++++++++++++++++++++++++++++++++++++++++
  let string = base64String + "/pg/v1/pay" + saltKey;
  console.log(string, "stringURL----");

  //+++++++++++++++++++++++++++++++++++++++++++++++++++++
  let sha256_val = sha256(string);
  // console.log(sha256_val, "sha256_val");

  let checksum = sha256_val + "###" + saltIndex;
  console.log(checksum, "checksum");

  //+++++++++++++++++++++++++++++++++++++++++++++++++++++
  //console.log(checksum);
  //+++++++++++++++++++++++++++++++++++++++++++++++++++++
  axios
    .post(
      ConstantJs.mainUrl,
      {
        request: base64String,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "X-VERIFY": checksum,
          accept: "application/json",
        },
      }
    )
    .then(function (response) {
      // console.log(response, "response-------");
      console.log(
        response.data.data.instrumentResponse,
        "response---------========"
      );
      res.redirect(response.data.data.instrumentResponse.redirectInfo.url);
      // res.redirect(ConstantJs.redirectUrlLive);
    })
    .catch(function (error) {
      console.log(error, "error--=========");
      // res.render('index', { page_respond_data: JSON.stringify(error) });
    });
});
//++++++++++++++++++++++++++++++++++++++++++++++++++++++
//PAY RETURN
//++++++++++++++++++++++++++++++++++++++++++++++++++++++
router.all("/pay-return-url", async function (req, res) {
  console.log(req.body, "req.body----");
  if (
    req.body.code == "PAYMENT_INITIATED" &&
    req.body.merchantId &&
    req.body.transactionId &&
    req.body.providerReferenceId
  ) {
    console.log(req.body.merchantId, "req.body.merchantId-----");
    console.log(req.body.transactionId, "req.body.transactionId-----");
    //++++++++++++++++++++++++++++++++++++++++++++++++++++++
    // 1.In the live please match the amount you get byamount you send also so that hacker can't pass static value.
    // 2.Don't take Marchent ID directly validate it with yoir Marchent ID
    //++++++++++++++++++++++++++++++++++++++++++++++++++++++
    // if (req.body.transactionId == store.get('uuid').tx && req.body.merchantId == 'PGTESTPAYUAT' && req.body.amount == 1000) {
    if (req.body.transactionId) {
      //+++++++++++++++++++++++++++++++++++++++++++++++++++++
      let saltKey = ConstantJs.saltKey;
      let saltIndex = ConstantJs.saltIndex;
      //++++++++++++++++++++++++++++++++++++++++++++++++++++++
      let surl =
        ConstantJs.paymentStatus +
        ConstantJs.merchantId +
        "/" +
        req.body.transactionId;
      console.log(surl, "surl");
      //+++++++++++++++++++++++++++++++++++++++++++++++++++++
      let string =
        "/pg/v1/status/" +
        ConstantJs.merchantId +
        "/" +
        req.body.transactionId +
        saltKey;
      //+++++++++++++++++++++++++++++++++++++++++++++++++++++
      let sha256_val = sha256(string);
      let checksum = sha256_val + "###" + saltIndex;
      console.log(checksum, "checksumm----");
      //+++++++++++++++++++++++++++++++++++++++++++++++++++++
      //console.log(checksum);
      //+++++++++++++++++++++++++++++++++++++++++++++++++++++
      axios
        .get(surl, {
          headers: {
            "Content-Type": "application/json",
            "X-VERIFY": checksum,
            "X-MERCHANT-ID": ConstantJs.merchantId,
            accept: "application/json",
          },
        })
        .then(async function (response) {
          //+++++++++++++++++++++++++++++++++++++++++++++++++
          //DB OPERATION
          //+++++++++++++++++++++++++++++++++++++++++++++++++
          //{PLease add your code.}
          //+++++++++++++++++++++++++++++++++++++++++++++++++
          //RETURN TO VIEW
          //+++++++++++++++++++++++++++++++++++++++++++++++++
          // console.log(response, "response--------");
          console.log(
            response.data.data.merchantId,
            "response.data.merchantId----"
          );
          console.log(response.data, "response.data");
          const transactionData =
            await TransactionModel.getDataByMerchantTransactioId(
              response.data.data.merchantTransactionId
            );
          console.log("transctaion", transactionData);
          const data = await TransactionModel.update(
            transactionData._id,
            response.data.data.merchantTransactionId,
            response.data.data.transactionId,
            ConstantJs.transactionComplete
          );
          const obj = {
            user_id: transactionData.user_id,
            transaction_amount: transactionData.transaction_amount,
          };
          const walletData = await WalletModel.userCredit(obj);
          // res.render('index', { page_respond_data: JSON.stringify(response.data) });
        })
        .catch(async function (error) {
          console.log(error, "error--------");
          const data = await TransactionModel.update(
            transactionData._id,
            response.data.data.merchantTransactionId,
            response.data.data.transactionId,
            ConstantJs.transactionFailure
          );
          // res.render('index', { page_respond_data: JSON.stringify(error) });
        });
    } else {
      console.log("error--------111");

      // res.render('index', { page_respond_data: "Sorry!! Error1" });
    }
    // }
  } else {
    console.log("error--------111");
    // res.render('index', { page_respond_data: "Sorry!! Error2" });
  }
});

// router.all("/pay-return-url", async function (req, res) {
//   console.log(req.body, "req.body----");
//   if (
//     req.body.code == "PAYMENT_SUCCESS" &&
//     req.body.merchantId &&
//     req.body.transactionId &&
//     req.body.providerReferenceId
//   ) {
//     console.log(req.body.merchantId, "req.body.merchantId-----");
//     console.log(req.body.transactionId, "req.body.transactionId-----");
//     //++++++++++++++++++++++++++++++++++++++++++++++++++++++
//     // 1.In the live please match the amount you get byamount you send also so that hacker can't pass static value.
//     // 2.Don't take Marchent ID directly validate it with yoir Marchent ID
//     //++++++++++++++++++++++++++++++++++++++++++++++++++++++
//     // if (req.body.transactionId == store.get('uuid').tx && req.body.merchantId == 'PGTESTPAYUAT' && req.body.amount == 1000) {
//     if (req.body.transactionId) {
//       //+++++++++++++++++++++++++++++++++++++++++++++++++++++
//       let saltKey = ConstantJs.saltKey;
//       let saltIndex = ConstantJs.saltIndex;
//       //++++++++++++++++++++++++++++++++++++++++++++++++++++++
//       let surl =
//         ConstantJs.paymentStatus +
//         ConstantJs.merchantId +
//         "/" +
//         req.body.transactionId;
//       console.log(surl, "surl");
//       //+++++++++++++++++++++++++++++++++++++++++++++++++++++
//       let string =
//         "/pg/v1/status/" +
//         ConstantJs.merchantId +
//         "/" +
//         req.body.transactionId +
//         saltKey;
//       //+++++++++++++++++++++++++++++++++++++++++++++++++++++
//       let sha256_val = sha256(string);
//       let checksum = sha256_val + "###" + saltIndex;
//       console.log(checksum, "checksumm----");
//       //+++++++++++++++++++++++++++++++++++++++++++++++++++++
//       //console.log(checksum);
//       //+++++++++++++++++++++++++++++++++++++++++++++++++++++
//       // axios
//       //   .get(surl, {
//       //     headers: {
//       //       "Content-Type": "application/json",
//       //       "X-VERIFY": checksum,
//       //       "X-MERCHANT-ID": ConstantJs.merchantId,
//       //       accept: "application/json",
//       //     },
//       //   })
//       //   .then(async function (response) {
//       //     //+++++++++++++++++++++++++++++++++++++++++++++++++
//       //     //DB OPERATION
//       //     //+++++++++++++++++++++++++++++++++++++++++++++++++
//       //     //{PLease add your code.}
//       //     //+++++++++++++++++++++++++++++++++++++++++++++++++
//       //     //RETURN TO VIEW
//       //     //+++++++++++++++++++++++++++++++++++++++++++++++++
//       //     // console.log(response, "response--------");
//       //     console.log(
//       //       response.data.data.merchantId,
//       //       "response.data.merchantId----"
//       //     );
//       //     console.log(response.data, "response.data");
//       //     const transactionData =
//       //       await TransactionModel.getDataByMerchantTransactioId(
//       //         response.data.data.merchantTransactionId
//       //       );
//       //     console.log("transctaion", transactionData);
//       //     const data = await TransactionModel.update(
//       //       transactionData._id,
//       //       response.data.data.merchantTransactionId,
//       //       response.data.data.transactionId,
//       //       ConstantJs.transactionComplete
//       //     );
//       //     const obj = {
//       //       user_id: transactionData.user_id,
//       //       transaction_amount: transactionData.transaction_amount,
//       //     };
//       //     const walletData = await WalletModel.userCredit(obj);
//       //     // res.render('index', { page_respond_data: JSON.stringify(response.data) });
//       //   })
//       //   .catch(async function (error) {
//       //     console.log(error, "error--------");
//       //     const data = await TransactionModel.update(
//       //       transactionData._id,
//       //       response.data.data.merchantTransactionId,
//       //       response.data.data.transactionId,
//       //       ConstantJs.transactionFailure
//       //     );
//       //     // res.render('index', { page_respond_data: JSON.stringify(error) });
//       //   });
//       const transactionData =
//         await TransactionModel.getDataByMerchantTransactioId("88ZF68IB");
//       console.log("transctaion", transactionData);
//       const data = await TransactionModel.update(
//         transactionData._id,
//         transactionData.merchant_transaction_id,
//         "WUYE387",
//         ConstantJs.transactionComplete
//       );
//       const obj = {
//         user_id: transactionData.user_id,
//         transaction_amount: transactionData.transaction_amount,
//       };
//       const walletData = await WalletModel.userCredit(obj);
//       console.log("walletData", walletData);
//     } else {
//       console.log("error--------111");

//       // res.render('index', { page_respond_data: "Sorry!! Error1" });
//     }
//     // }
//   } else {
//     console.log("error--------111");
//     // res.render('index', { page_respond_data: "Sorry!! Error2" });
//   }
// });

//++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;
//++++++++++++++++++++++++++++++++++++++++++++++++++++++

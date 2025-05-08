module.exports.activeStatus = 1;

module.exports.deActiveStatus = 0;

module.exports.deleteStatus = 2;

module.exports.failStatus = 0;

module.exports.successStatus = 1;

module.exports.errorStatus = 2;

module.exports.alreadyGeneratedStatus =2;

module.exports.walletRequestedPending = 0;

module.exports.walletRequestedComplete = 1;

module.exports.walletRequestedReject = 2;

module.exports.walletRequestedApprove = 5;

module.exports.completeStatus = 1;

module.exports.oneToOne = 10001;

module.exports.broadcast = 10002;

module.exports.notVerified = 3;

module.exports.addBalance = 1;

module.exports.launchGame = 2;

module.exports.endGame = 4;

module.exports.abandonedGame = 5;


module.exports.credit_transaction_note = "Amount credit in wallet";

module.exports.debit_transaction_note = "Amount debit in wallet";

module.exports.credit_winning_transaction_note = "Amount credit in earning";

module.exports.debit_winning_transaction_note = "Amount debit in earning";

module.exports.credit_bonus_transaction_note = "Amount credit in bonus";

module.exports.debit_bonus_transaction_note = "Amount debit in bonus";

module.exports.tdsDeduction = 0.3;

module.exports.transactionPending = 0;

module.exports.transactionComplete = 1;

module.exports.transactionFailure = 2;

module.exports.transactionNotFound = 3;

module.exports.credit = 1;

module.exports.debit = 0;

module.exports.redirectUrlTest =
  "http://localhost:3001/phonePay/pay-return-url/";

module.exports.callbackUrlTest =
  "http://localhost:3001/phonePay/pay-return-url/";

module.exports.redirectUrlLive =
  "https://api.sharkpocket.in/phonePay/pay-return-url/";

module.exports.callbackUrlLive =
  "https://api.sharkpocket.in/phonePay/pay-return-url/";

module.exports.merchantId = "M22C1UV1ZU22F"; //"M110NES2UDXSUAT" //"PGTESTPAYUAT"

module.exports.merchantUserId = "MUID123";

module.exports.saltKey = "ba54e949-b17c-4e1b-8c73-3578383a8b7a"; //"5afb2d8c-5572-47cf-a5a0-93bb79647ffa" //"099eb0cd-02cf-4e2a-8aca-3e6c6aff0399"

module.exports.saltIndex = 1;

// module.exports.mainUrl = "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/pay"
module.exports.mainUrl = "https://api.phonepe.com/apis/hermes/pg/v1/pay";

// module.exports.paymentStatus = "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/status/"
module.exports.paymentStatus =
  "https://api.phonepe.com/apis/hermes/pg/v1/status/";

// module.exports.urlWithCode = "https://api.sharkpocket.in/phonePay/pay/"
module.exports.urlWithCode = "https://api.sharkpocket.in/phonePay/pay/";

module.exports.status = "1";

module.exports.x_client_id = "CF769595CSPGUSE2FDJC73D11MR0";
module.exports.x_client_secret =
  "cfsk_ma_prod_67d03cd1b7e4a63723b2540b32ed82ae_6da8d36e";
module.exports.send_otp_url =
  "https://api.cashfree.com/verification/offline-aadhaar/otp";
module.exports.verify_otp_url =
  "https://api.cashfree.com/verification/offline-aadhaar/verify";

module.exports.pan_url = "https://api.cashfree.com/verification/pan";

module.exports.verify_Account_url =
  "https://api.cashfree.com/verification/bank-account/sync";

  module.exports.razorpay_create_contact_url="https://api.razorpay.com/v1/contacts";
  module.exports.razorpay_create_fund_account_url="https://api.razorpay.com/v1/fund_accounts";
  module.exports.razorpay_create_Payout_url="https://api.razorpay.com/v1/payouts";
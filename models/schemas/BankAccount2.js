var mongoose = require("mongoose");

const BankAccountSchema2 = mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: false,
    default: "",
  },
  row_data: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  // razorpay_fund_data: {
  //   type: mongoose.Schema.Types.Mixed,
  //   required: false,
  // },
  account_no : {type:Number,required:false},
  ifsc_code :{type:String,required:false},
  status: { type: String, required: false, default: "pending"},
  bank_name:{type:String,required:false},
  created_at: { type: Number, required: false },
  updated_at: { type: Number, required: false },
});

module.exports = mongoose.model("BankAccount2", BankAccountSchema2);

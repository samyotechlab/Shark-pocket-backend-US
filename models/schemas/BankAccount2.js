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
  account_no : {type:Number,required:flase},
  ifsc_code :{type:String,required:flase},
  bank_name:{type:String,required:flase},
  created_at: { type: Number, required: false },
  updated_at: { type: Number, required: false },
});

module.exports = mongoose.model("BankAccount2", BankAccountSchema2);

const mongoose = require("mongoose");
const UserWinningExpectation = require("../schemas/UserWinningExpectation");

module.exports.add = async function (data) {
  console.log("req.body ===== >",data.data.user_id)
  try {
    const { user_id, userExpectations,game_id } = data.data;

    console.log("userExpectations",userExpectations)

    const newExpectation = new UserWinningExpectation({
      user_id,
      game_id,
      userExpectations,
      created_at: moment.utc().valueOf(),
      updated_at: moment.utc().valueOf(),
    });
    console.log("newExpectation",newExpectation)
    const savedExpectation = await newExpectation.save();
    console.log("savedExpectation",savedExpectation)
    return { 
      status: "success", 
      message: "User winning expectation added successfully", 
      data: savedExpectation 
    };
  } catch (error) {
    return { status: "fail", message: "Something went wrong", error: error.message };
  }
};

module.exports.edit = async function (user_id, game_id, data) {
    try {
      const { userExpectations } = data;
  
      const updatedExpectation = await UserWinningExpectation.findOneAndUpdate(
        {user_id:  mongoose.Types.ObjectId(user_id),game_id: mongoose.Types.ObjectId(game_id) },
        { userExpectations, updated_at: Date.now() },
        { new: true }
      );
  
      if (!updatedExpectation) {
        return { status: "fail", message: "User winning expectation not found" };
      }
  
      return { status: "success", message: "User winning expectation updated successfully", data: updatedExpectation };
    } catch (error) {
      return { status: "fail", message: "Something went wrong", error: error.message };
    }
  };


  module.exports.get = async function (user_id, game_id) {
    console.log("user_id",user_id)
    console.log("game_id",game_id)
    try {
      const expectation = await UserWinningExpectation.findOne({
        user_id: mongoose.Types.ObjectId(user_id),
        game_id: mongoose.Types.ObjectId(game_id),
      });

      console.log("expectation",expectation)
      if (!expectation) {
        console.log("User winning expectation not found")
        return { status: "success", message: "User winning expectation not found",data:expectation,dataShow:false};
      }
      return { status: "success", message: "User winning expectation retrieved successfully", data: expectation,dataShow:true};
    } catch (error) {
      return { status: "fail", message: "Something went wrong", error: error.message };
    }
  };
const mongoose = require("mongoose");
const HelpAndSupport = require("./schemas/HelpAndSupport.js");
const CommonHelper = require("./../helpers/CommonHelper");
const ConstantJs = require("./../helpers/Constant.js");
const UtilJs = require("./../helpers/Util.js");
const moment = require("moment");
module.exports.list = async function (req, res, next) {
  // Extract pagination parameters
  let page = parseInt(req.body.page) || 1;
  let perPage = parseInt(req.body.limit) || 10;
  let start = (page - 1) * perPage;

  // Extract search query
  let searchQuery = req.body.search || "";

  // Build base match conditions
  let s_data = {
    status: { $ne: 2 }, // Exclude status 2
  };

  // Define projection
  const project = {
    _id: "$_id",
    user_id: "$user_id",
    user_name: "$_user.name",
    user_mobile: "$_user.mobile",
    title: "$title",
    description: "$description",
    ticket: "$ticket_id",
    status: "$status",
    created_at: "$created_at",
    updated_at: "$updated_at",
  };

  try {
    // Main data aggregation with pagination
    const data = await HelpAndSupport.aggregate([
      { $match: s_data },
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: false } },
      {
        $match:
          searchQuery.trim() !== ""
            ? {
                $or: [
                  { title: { $regex: searchQuery, $options: "i" } },
                  { description: { $regex: searchQuery, $options: "i" } },
                  { "_user.name": { $regex: searchQuery, $options: "i" } },
                  { "_user.mobile": { $regex: searchQuery, $options: "i" } },
                ],
              }
            : {},
      },
      { $sort: { _id: -1 } },
      { $skip: start },
      { $limit: perPage },
      { $project: project },
    ]);

    // Count total records
    const total = await HelpAndSupport.aggregate([
      { $match: s_data },
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "_user",
        },
      },
      { $unwind: { path: "$_user", preserveNullAndEmptyArrays: false } },
      {
        $match:
          searchQuery.trim() !== ""
            ? {
                $or: [
                  { title: { $regex: searchQuery, $options: "i" } },
                  { description: { $regex: searchQuery, $options: "i" } },
                  { "_user.name": { $regex: searchQuery, $options: "i" } },
                  { "_user.mobile": { $regex: searchQuery, $options: "i" } },
                ],
              }
            : {},
      },
      { $count: "total" },
    ]);

    const totalRecords = total.length > 0 ? total[0].total : 0;

    if (data && data.length > 0) {
      // Format created_at dates
      const formattedData = await Promise.all(
        data.map(async (row) => {
          row.created_at = moment(row.created_at).format("DD-MM-YYYY");
          return row;
        })
      );

      return next({
        status: 1,
        message: "Data Loaded Successfully",
        data: formattedData,
        totalRecords: totalRecords,
      });
    } else {
      return next({
        status: 0,
        message: "No Tickets Found",
        data: [],
        totalRecords: 0,
      });
    }
  } catch (err) {
    console.error("Error in list:", err);
    return next({
      status: 0,
      message: "Server Error",
      error: err.message,
    });
  }
};

module.exports.status = async function (req, next) {
  const data = await HelpAndSupport.findById({ _id: req.body._id });
  HelpAndSupport.updateOne(
    { _id: req.body._id },
    { status: data.status == 1 ? 0 : 1 },
    function (err, data) {
      return next(UtilJs.changeStatus(err));
    }
  );
};

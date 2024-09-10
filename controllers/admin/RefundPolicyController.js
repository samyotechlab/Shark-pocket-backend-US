module.exports.index = async function (req, res, next) {
  res.render("refundPolicy/index", {
    layout: "refundPolicy/index",
  });
};

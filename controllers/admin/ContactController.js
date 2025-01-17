module.exports.index = async function (req, res, next) {
  res.render("contact/index", {
    layout: "contact/index",
  });
};


module.exports.howToPlay=async function (req, res, next) {
  res.render("howToPlay/index", {
    layout: "howToPlay/index",
  });
};

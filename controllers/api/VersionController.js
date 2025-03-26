const Version = require('../../models/api/Version');

module.exports.postVersion = async function (req,res,next) {
   Version.postVersion(req,res,function(data){
    res.send(data)
   })
}
module.exports.getVersion = async function (req, res, next) {
    Version.getVersion(req, res, function (data) {
    res.send(data);
  });
};
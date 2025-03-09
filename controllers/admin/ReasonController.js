const Reason=require('../../models/api/ReasonModel')

module.exports.store = async function (req, res, next) {
    Reason.AddReason(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    Reason.GetReason(req, res, function (data) {
        res.send(data);
    });
}


module.exports.update=async function(req,res,next){
    Reason.UpdateReason(req,res,function(data){
        res.send(data);
    })
}


module.exports.delete=async function(req,res,next){
    Reason.DeleteReason(req,res,function(data){
        res.send(data);
    })
}
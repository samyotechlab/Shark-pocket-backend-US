const Title=require('../../models/api/SupportTitleModel')
module.exports.store = async function (req, res, next) {
    Title.AddTitle(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    Title.GetTitle(req, res, function (data) {
        res.send(data);
    });
}


module.exports.update=async function(req,res,next){
    Title.UpdateTitle(req,res,function(data){
        res.send(data);
    })
}


module.exports.delete=async function(req,res,next){
    Title.DeleteTitle(req,res,function(data){
        res.send(data);
    })
}
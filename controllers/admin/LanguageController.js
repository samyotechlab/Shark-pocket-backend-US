const Language=require('../../models/api/LanguageModel');

module.exports.store = async function (req, res, next) {
    Language.AddLanguage(req, res, function (data) {
        res.send(data);
    });
};

module.exports.list = async function (req, res, next) {
    Language.GetLanguage(req, res, function (data) {
        res.send(data);
    });
}


module.exports.update=async function(req,res,next){
    Language.UpdateLanguage(req,res,function(data){
        res.send(data);
    })
}


module.exports.delete=async function(req,res,next){
    Language.DeleteLanguage(req,res,function(data){
        res.send(data);
    })
}
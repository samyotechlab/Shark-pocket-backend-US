module.exports.index = async function (req, res, next) {
    res.render('termsAndCondition/index',{
        layout:'termsAndCondition/index'
    })
};
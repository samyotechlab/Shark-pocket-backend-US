module.exports.index = async function (req, res, next) {
    res.render('helpAndSupport/index',{
        layout:'helpAndSupport/index'
    })
};
module.exports.index = async function (req, res, next) {
    res.render('support/index',{
        layout:'support/index'
    })
};
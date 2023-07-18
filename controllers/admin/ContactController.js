module.exports.index = async function (req, res, next) {
    res.render('contact/index',{
        layout:'contact/index'
    })
};
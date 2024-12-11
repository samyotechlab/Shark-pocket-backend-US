
// module.exports.admin = function(req, res, next) {
//     if(typeof req.session.user != "undefined" && req.session.user._id) {
//         res.locals.user = req.session.user;
//         next();
//     } else {
//         res.redirect('/');
//     }
// };

const jwt = require('jsonwebtoken');
module.exports.adminLogin = function(req, res, next) {
    try {
        // console.log(req.headers.token)
        const decoded = jwt.verify(req.headers.token, 'secret');
        // console.log(decoded)

        req.tokendata = decoded;
        // also check on login process
        // check status = 1
        // check authenticate = 1
        // check suspend = 0
        // check blocked = 0
        next();
    } catch (error) {
        return next(response(req, res));
    }
};
function response(req, res) {
    return res.status(401).json({ status: 2, message: 'failed' });
}

module.exports.userLogin = function(req, res, next) {
    
    try {
        const decoded = jwt.verify(req.headers.token, 'secret');
        req.tokendata = decoded;
        // also check on login process
        // check status = 1
        // check authenticate = 1
        // check suspend = 0
        // check blocked = 0
        next();
    } catch (error) {
        return next(response(req, res));
    }
};
function response(req, res) {
    return res.status(401).json({ status: 2, message: 'failed' });
}

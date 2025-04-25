var Config = require('./schemas/Config');

module.exports.getValBykey = function (skey) {
    return new Promise(function (resolve, reject) {
        where = { skey: skey };
        Config.findOne().where(where).then(function (data, err) {
            if (data.val_type == 0) {
                resolve(data.sval);
            } else {
                resolve(data.ival);
            }
        });
    });
};

module.exports.getBykey = function (skey) {
    return new Promise(function (resolve, reject) {
        let where = { skey: skey };
        Config.findOne().where(where).then(function (data, err) {
            resolve(data);
        });
    });
};


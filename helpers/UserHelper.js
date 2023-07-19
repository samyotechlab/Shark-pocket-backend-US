module.exports.userAvatar = function (avatar) {
    return new Promise(function (resolve, reject) {
        if (avatar != "") {
            resolve(locals.user_avatar.path + avatar);
        } else {
            resolve(locals.user_avatar.default_path);
        }
    });
}


module.exports.gameImage = function (images) {
    return new Promise(function (resolve, reject) {
        if (images != "") {
            resolve(locals.game_image.path + images);
        } else {
            resolve(locals.game_image.default_path);
        }
    });
}

module.exports.documentImage = function (images) {
    return new Promise(function (resolve, reject) {
        if (images != "") {
            resolve(locals.documents_image.path + images);
        } else {
            resolve(locals.documents_image.default_path);
        }
    });
}



// config/index.js
const path = require('path');
const dotenv = require("dotenv");
dotenv.config();

const {
    BASE_URL,
    WEBSITE_NAME,
    live
} = process.env;

const getPaths = (folder) => ({
    base_path: path.join('./public/uploads', folder, '/'),
    path: `${BASE_URL}public/uploads/${folder}/`,
    default_path: `${BASE_URL}public/assets/images/blank-img.png`
});

const config = {
    pages: 10,
    isLive: live,
    tokenExpDays: '1D',
    EmployeeValidDays: '365',
    layout: 'views/contact/index',
    web_page_layout: 'contact/layout',
    websiteName: WEBSITE_NAME,
    assetsImage: `${BASE_URL}public/assets/images/`,
    adminAssetsJs: `${BASE_URL}public/assets/js/custom/`,
    user_avatar: getPaths('user'),
    documents_image: getPaths('documents'),
    game_image: getPaths('game'),
    payment_image: {
        base_path: './public/uploads/payment/',
        path: `${BASE_URL}public/uploads/payment/`,
    },
    banner: {
        base_path: './public/uploads/banner/',
        path: `${BASE_URL}public/uploads/banner/`,
    },
};

module.exports = config;

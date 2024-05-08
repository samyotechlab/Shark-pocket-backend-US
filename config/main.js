module.exports = (port) => {
    const env = process.env;
    var baseURL = env.BASE_URL;
    const config = {
        pages: 10,
        isLive: env.live,
        tokenExpDays: '1D',
        EmployeeValidDays: '365',
        layout: 'views/contact/index',
        web_page_layout: 'contact/layout',
        websiteName: env.WEBSITE_NAME,
        assetsImage: env.BASE_URL + 'public/assets/images/',
        adminAssetsJs: env.BASE_URL + 'public/assets/js/custom/',
        user_avatar: {
            base_path: './public/uploads/user/',
            path: baseURL + 'public/uploads/user/',
            default_path: baseURL + 'public/assets/images/blank-img.png'
        },
        documents_image: {
            base_path: './public/uploads/documents/',
            path: baseURL + 'public/uploads/documents/',
            default_path: baseURL + 'public/assets/images/blank-img.png'
        },
        game_image: {
            base_path: './public/uploads/game/',
            path: baseURL + 'public/uploads/game/',
            default_path: baseURL + 'public/assets/images/blank-img.png'
        },
        payment_image: {
            base_path: './public/uploads/payment/',
            path: baseURL + 'public/uploads/payment/',
            // default_path: baseURL + 'public/assets/images/blank-img.png'
        },
        banner: {
            base_path: './public/uploads/banner/',
            path: baseURL + 'public/uploads/banner/',
            // default_path: baseURL + 'public/assets/images/blank-img.png'
        },
    };
    return config;
}
const axios = require('axios');

module.exports.sendSms = async function (mobile_no, otp,hash) {

    if (locals.isLive == 1) {
        const url = `https://www.fast2sms.com/dev/bulkV2`;

        const params = {
            authorization: process.env.FAST_TO_SMS_API_KEY,
            route: 'dlt',
            sender_id: 'SHRKPT',
            message: '181715',
            variables_values: `${otp}|${hash}`,
            flash: 0,
            numbers: mobile_no
        };
        try {
            const response = await axios.get(url, { params });
            console.log('API Response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error making API call:', error.response?.data || error.message);
            return false;
        }
    } else {
        return true;
    }
};

const Axios = require('axios')
// const apiUrl = `https://www.fast2sms.com/dev/bulkV2?authorization= ${process.env.FAST_TO_SMS_API_KEY}&route=q&message=Test&flash=0&numbers=9752759575`


module.exports.sendSms = async function (mobile_no, msg, otp) {
    console.log("msg",msg)
    if (locals.isLive == 1) {
        // const url = `https://www.fast2sms.com/dev/bulkV2?authorization= ${process.env.FAST_TO_SMS_API_KEY}&route=q&message=${msg}&flash=0&numbers=${mobile_no}`;
        const url = `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST_TO_SMS_API_KEY}&route=otp&variables_values=${otp}&flash=0&numbers=${mobile_no}`;
        console.log(url, "------url-----")
        Axios.get(url)
            .then(response => {
                console.log('API Response:', response.data);
            })
            .catch(error => {
                console.error('Error making API call:', error.message);
            });
        return (true)

    } else {
        return (true)
    }
}
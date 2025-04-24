const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY)

module.exports.sendEmail = function (to, subject, html) {
    return new Promise(function (resolve, reject) {
        const formsection = {
            name: "Proaxiom Contact",
            email: process.env.SEND_EMAIL_FROM,
        }
        const msg = {
            to: to,
            from: formsection,
            subject: subject,
            html: html,
        }

        sgMail
            .send(msg)
            .then((response) => {
                resolve(true)
            })
            .catch((error) => {
                console.error(error)
                resolve(false)
            })
    });
};
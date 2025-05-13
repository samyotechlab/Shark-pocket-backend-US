const refund=require('../../models/RefundModel')

module.exports.refundAmount = function (req, res) {
    refund.refundAmount(req, function (data) {
        res.send(data);
    });
};

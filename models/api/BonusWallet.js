const mongoose  = require('mongoose');
const bonuswallet  = require('../schemas/BonusWallet.js')

module.exports = {
    async getById(req, res, callback) {
        try {
            const { id } = req.params;
            const user_id =mongoose.Types.ObjectId(id)
            const data = await bonuswallet.find({user_id:user_id})
            if (!data) return callback({ error: 'Data not found' });
            callback(data);
        } catch (err) {
            callback({ error: 'Failed to fetch data', details: err.message });
        }
    },
};

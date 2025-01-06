module.exports.TdsList = async function (req, res, next) {
    const { income, taxRate } = req.body;

  if (!income || !taxRate) {
    return res.status(400).json({
      status: 'error',
      message: 'Income and tax rate are required',
    });
  }

  const tds = (Number(income) * Number(taxRate)) / 100;

  return res.status(200).json({
    status: 'success',
    data: {
      income,
      taxRate,
      tds,
    },
  });
}
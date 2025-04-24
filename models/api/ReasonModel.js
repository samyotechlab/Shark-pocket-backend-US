const ReasonSchema = require("../schemas/ReasonSchema");
const mongoose = require("mongoose");
module.exports.AddReason = async function (req, res) {
  const { reason } = req.body;
  try {
    const Updatedreason = new ReasonSchema({ reason: reason });
    await Updatedreason.save();
    res.status(201).json({Updatedreason,messages:"Reason added successfully"});
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports.GetReason = async function (req, res) {
  try {
    const reasons = await ReasonSchema.find();
    res.status(200).json(reasons);
  } catch (error) {
    console.error("Error fetching reasons:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports.UpdateReason = async function (req, res) {
  const { id } = req.params;
  try {
    const reason = await ReasonSchema.findByIdAndUpdate(
      mongoose.Types.ObjectId(id),
      { reason: req.body.reason },
      { new: true }
    );
    if (!reason) return res.status(404).json({ message: "Reason not found" });
    res.status(200).json({reason:reason, message: "Reason updated successfully" });
  } catch (error) {
    console.error("Error updating reason:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports.DeleteReason = async function (req, res) {
  const { id } = req.params;
  try {
    const reason = await ReasonSchema.findByIdAndDelete(mongoose.Types.ObjectId(id));
    if (!reason) return res.status(404).json({ message: "Reason not found" });
    res.status(200).json({ message: "Reason deleted successfully" });
  } catch (error) {
    console.error("Error deleting reason:", error);
    res.status(500).json({ message: error.message });
  }
};

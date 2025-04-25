const mongoose = require("mongoose");
const SupportTitleSchema=require('../schemas/SupportReasonsSchemas')
module.exports.AddTitle = async function (req, res) {
  const { title } = req.body;
  try {
    const Updatedtitle = new SupportTitleSchema({ title: title });
    await Updatedtitle.save();
    res.status(201).json({Updatedtitle,messages:"title added successfully"});
  } catch (error) {
    console.error("Error adding title:", error);  
    res.status(500).json({ message: error.message });
  }
};

module.exports.GetTitle = async function (req, res) {
  try {
    const titles = await SupportTitleSchema.find();
    res.status(200).json(titles);
  } catch (error) {
    console.error("Error fetching titles:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports.UpdateTitle = async function (req, res) {
  const { id } = req.params;
  try {
    const title = await SupportTitleSchema.findByIdAndUpdate(
      mongoose.Types.ObjectId(id),
      { title: req.body.title },
      { new: true }
    );
    if (!title) return res.status(404).json({ message: "title not found" });
    res.status(200).json({title:title, message: "title updated successfully" });
  } catch (error) {
    console.error("Error updating title:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports.DeleteTitle = async function (req, res) {
  const { id } = req.params;
  try {
    const title = await SupportTitleSchema.findByIdAndDelete(mongoose.Types.ObjectId(id));
    if (!title) return res.status(404).json({ message: "title not found" });
    res.status(200).json({ message: "title deleted successfully" });
  } catch (error) {
    console.error("Error deleting title:", error);
    res.status(500).json({ message: error.message });
  }
};

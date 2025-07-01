const LanguageSchema = require("../schemas/LanguageSchema");
const mongoose = require("mongoose");
const UtilJs = require("../../helpers/Util.js");
const ConstantJs = require("../../helpers/Constant.js");


module.exports.AddLanguage = async function (req, res,next) {
    const { language } = req.body;
    try {
        const Updatedlanguage = new LanguageSchema({ language: language });
        await Updatedlanguage.save();
        return next(UtilJs.generateNormalOutput({ 
            status: ConstantJs.successStatus,
            message: "Language Saved Successfully",
            data:Updatedlanguage
        }));
    } catch (error) {
        return next(UtilJs.generateNormalOutput({ 
            status: ConstantJs.failStatus, 
            message: "Something Went Wrong" 
        }));
    }
};

module.exports.GetLanguage = async function (req, res,next) {
    try {
        const languages = await LanguageSchema.find({});
        return next(UtilJs.generateNormalOutput({ 
            status: ConstantJs.successStatus, 
            message: "Data Loaded Successfully", data: languages 
        }))
    } catch (error) {
        console.error("Error fetching languages:", error);
        return next(UtilJs.generateNormalOutput({ 
            status: ConstantJs.failStatus, 
            message: "Something Went Wrong" 
        }));
    }
};

module.exports.UpdateLanguage = async function (req, res,next) {
    const { id } = req.params;
    try {
        const language = await LanguageSchema.findByIdAndUpdate(
            mongoose.Types.ObjectId(id),
            { language: req.body.language },
            { new: true }
        );
        if (!language) return res.status(404).json({ message: "Language not found" });
        res.status(200).json({ language: language, message: "Language updated successfully" });
    } catch (error) {
        console.error("Error updating language:", error);
        res.status(500).json({ message: error.message });
    }
};

module.exports.DeleteLanguage = async function (req, res,next) {
    const { id } = req.params;
    try {
        const language = await LanguageSchema.findByIdAndDelete(mongoose.Types.ObjectId(id));
        if (!language) return res.status(404).json({ message: "Language not found" });
        res.status(200).json({ message: "Language deleted successfully" });
    } catch (error) {
        console.error("Error deleting language:", error);
        res.status(500).json({ message: error.message });
    }
};


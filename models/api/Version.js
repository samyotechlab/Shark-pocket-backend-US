const Version = require('../schemas/Version.js');
const mongoose = require("mongoose");
const moment = require("moment");

module.exports.getVersion = async function (req, res, next) {
    try {
        const latestVersion = await Version.findOne().sort({ created_at: -1 });

        if (!latestVersion) {
            return res.status(404).json({ success: false, message: "No version found." });
        }

        const formatDecimal = (value) => {
            if (!value) return "0.0"; 
            return parseFloat(value.toString()).toFixed(1);
        };

        const data =  {
            android: formatDecimal(latestVersion.android), 
            ios: formatDecimal(latestVersion.ios), 
            created_at: latestVersion.created_at,
            updated_at: latestVersion.updated_at,
        }
        console.log("dtaa",data)
        res.status(200).json({
            success: true,
            message: "Latest version fetched successfully.",
            data:data
        });
    } catch (error) {
        console.error("Error fetching version:", error);
        next(error);
    }
};



module.exports.postVersion = async function (req, res, next) {
    try {
        const { android, ios } = req.body;
        console.log("Received data - android:", android, "ios:", ios);

        if (!android || !ios || isNaN(android) || isNaN(ios)) {
            return res.status(400).json({ success: false, message: "Valid version numbers are required." });
        }

        // Convert to float and ensure one decimal place
        const androidStr = parseFloat(android).toFixed(1).toString();
        const iosStr = parseFloat(ios).toFixed(1).toString();

        console.log("Converted to strings - android:", androidStr, "ios:", iosStr);

        const newVersion = new Version({
            android: mongoose.Types.Decimal128.fromString(androidStr),
            ios: mongoose.Types.Decimal128.fromString(iosStr),
            created_at: moment.utc().valueOf(),
            updated_at: moment.utc().valueOf(),
        });

        console.log("newVersion object before saving:", newVersion);

        const data = await newVersion.save();
        console.log("Data saved successfully:", data);

        res.status(201).json({ success: true, message: "Version created successfully.", data: newVersion });
    } catch (error) {
        console.error("Error saving version:", error);
        next(error);
    }
};

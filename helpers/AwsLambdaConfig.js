const AWS = require("aws-sdk");

const lambda = new AWS.Lambda({
    region: "ap-south-1",
    accessKeyId: "AKIAXDU7F4WD5YT4QTJ2",
    secretAccessKey: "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",
  });

  module.exports = lambda
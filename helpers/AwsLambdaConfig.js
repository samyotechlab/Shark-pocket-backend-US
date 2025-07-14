const AWS = require("aws-sdk");

const lambda = new AWS.Lambda({
    region: "ap-south-1",
    accessKeyId: "AKIAXOSTIZ6OSHGVPBMF",
    secretAccessKey: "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",
  });

  module.exports = lambda
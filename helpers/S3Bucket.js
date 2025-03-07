const { S3Client } = require("@aws-sdk/client-s3");

const bucketName = process.env.BUCKET_NAME
const bucketRegion = process.env.BUCKET_REGION
const accessKey = process.env.ACCESS_KEY
const secretAccessKey = process.env.SECRET_ACCESS_KEY

console.log("bucketRegion",bucketRegion)
console.log("bucketRegion",accessKey)

module.exports.s3Bucket = ()=>{
    const s3 = new S3Client({
        credentials: {
          accessKeyId: accessKey,
          secretAccessKey: secretAccessKey,
        },
        region: bucketRegion
      })
    return s3 ;
}


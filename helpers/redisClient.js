const Redis = require("ioredis");

const redis = new Redis({
  host: "mmaster.shark-pocket-redis.s3c03t.aps1.cache.amazonaws.com",
  port: 6379,
  connectTimeout: 10000, // Optional: customize timeout
});

redis.on("error", (err) => {
  console.error("Redis connection error:", err);
});

module.exports = redis;
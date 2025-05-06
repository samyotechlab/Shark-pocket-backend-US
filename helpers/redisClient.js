const Redis = require("ioredis");

const redis = new Redis({
  host: "YOUR_REDIS_HOST",
  port: 6379,
  connectTimeout: 10000,
});

redis.on("connect", () => {
  console.log("✅ Redis connected successfully");
});

redis.on("error", (err) => {
  console.error("❌ Redis connection error:", err);
});

module.exports = redis;
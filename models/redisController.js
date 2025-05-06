const redis = require("../helpers/redisClient");

module.exports.testRedisConnection = async (req, res) => {
    try {
      await redis.set("test_key", "Redis connected successfully");
      const message = await redis.get("test_key");
      return res.status(200).json({ message });
    } catch (error) {
      console.error("Controller Error:", error);
      return res.status(500).json({ error: "Redis connection failed" });
    }
  };
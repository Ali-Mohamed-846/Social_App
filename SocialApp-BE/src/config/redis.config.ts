import { createClient } from "redis";
import envConfig from "./env.config.js";


export const redisConfig = {
    url:envConfig.redis.url!
}

export const redisClient = createClient(redisConfig)
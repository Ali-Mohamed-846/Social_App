import { redisClient } from './../../config/redis.config.js';
import { createClient } from "redis";
import { redisConfig } from "../../config/redis.config.js";
redisClient.on('error', (error) => {
    console.error('Redis Client Error', error);
});
export const redisConnection = async () => {
    {
        if (!redisClient.isOpen) {
            await redisClient.connect();
        }
        console.log('Redis connection Success');
    }
};

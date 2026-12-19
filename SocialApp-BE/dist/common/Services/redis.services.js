import { redisClient } from '../../config/redis.config.js';
class RedisService {
    get = (key) => {
        return redisClient.get(key);
    };
    del = (key) => {
        return redisClient.del(key);
    };
    set = ({ key, value, options }) => {
        return redisClient.set(key, value, options);
    };
    TTL = (key) => {
        return redisClient.ttl(key);
    };
    expire = (key, expiresIn) => {
        return redisClient.expire(key, expiresIn);
    };
    calculateTTL = (expiration) => {
        const currentTime = Math.floor(Date.now() / 1000);
        return expiration - currentTime;
    };
    incr = (key) => {
        return redisClient.incr(key);
    };
}
export default RedisService;

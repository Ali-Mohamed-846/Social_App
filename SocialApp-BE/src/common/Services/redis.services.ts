import type { RedisArgument, SetOptions } from 'redis';
import { redisClient } from '../../config/redis.config.js';


class RedisService {
 get = (key:RedisArgument) => {
  return redisClient.get(key);
};

 del = (key:RedisArgument) => {
  return redisClient.del(key);
};

 set = ({ key, value, options }:{ key:RedisArgument, value:string, options?:SetOptions }) => {
  return redisClient.set(key, value, options);
};

 TTL = (key:RedisArgument) => {
  return redisClient.ttl(key);
};

 expire = (key:RedisArgument, expiresIn:number) => {
  return redisClient.expire(key, expiresIn);
};

 calculateTTL = (expiration:number) => {
  const currentTime = Math.floor(Date.now() / 1000);
  return expiration - currentTime;
};
 incr = (key:RedisArgument) => {
return redisClient.incr(key)
};

}

export default RedisService 
import Redis from "ioredis";
import { IcacheProvider } from "./cache.interface";
interface Iredisconfig{
    host:string;
    port:number;
    password:string;
}
export class RedisCacheProvider implements IcacheProvider {
  private client;

  constructor(config:Iredisconfig) {
    this.client = new Redis({
      host: config.host,
      port: config.port,
      password: config.password,
      lazyConnect: true,
      maxLoadingRetryTime: 3
    });

    this.client.on('error', (err:Error) => console.log('redis server error:', err.message));
    this.client.connect()
      .catch((err:Error) => console.log('fail to connect to redis', err.message));
  }
  async set(key:string, value:string, ttl:number) {
    return this.client.set(key, value, 'EX', ttl);
  }

  async get(key:string) {
    return this.client.get(key);
  }

  async del(key:string) {
    return this.client.del(key);
  }

  async ttl(key:string) {
    return this.client.ttl(key);
  }
  sAdd(key:string,value:string):Promise<number>{
    return this.client.sadd(key,value)
  };
    sRem(key:string,value:string):Promise<number>{
      return this.client.srem(key,value)
    };
    sMembers(key:string):Promise<string[]>{
      return this.client.smembers(key)
    };
    sIsMember(key:string,value:string):Promise<number>{
      return this.client.sismember(key,value)
    };
}


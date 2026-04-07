declare let redisClient: any;
export declare const connectRedis: () => Promise<void>;
export declare const disconnectRedis: () => Promise<void>;
export declare const cacheGet: (key: string) => Promise<any | null>;
export declare const cacheSet: (key: string, value: any, ttl?: number) => Promise<void>;
export declare const cacheDelete: (pattern: string) => Promise<void>;
export declare const cacheClear: () => Promise<void>;
export declare const isCacheAvailable: () => boolean;
export { redisClient };
//# sourceMappingURL=redis.d.ts.map
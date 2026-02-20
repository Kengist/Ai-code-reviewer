/**
 * In-memory rate limiter. Use @upstash/ratelimit for production with Redis.
 * Install: npm install @upstash/ratelimit @upstash/redis
 * And set UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
 */
const limit = 5;
const windowMs = 60 * 1000; // 1 minute
const requests = new Map<string, number[]>();

export const ratelimit = {
  limit: async (ip: string) => {
    const now = Date.now();
    const timestamps = requests.get(ip) ?? [];
    const recent = timestamps.filter((t) => now - t < windowMs);

    if (recent.length >= limit) {
      return { success: false as const };
    }

    recent.push(now);
    requests.set(ip, recent);
    return { success: true as const };
  },
};

const redis = require('../config/redis')

const rateLimiter = async (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress
    const key = `ratelimit:${ip}`
    const limit = 10
    const windowSeconds = 60

    try {
        const current = await redis.incr(key)

        if (current === 1) {
            await redis.expire(key, windowSeconds)
        }

        if (current > limit) {
            const ttl = await redis.ttl(key)
            return res.status(429).json({
                success: false,
                message: 'Too many requests. Try again later.',
                retryAfter: ttl
            })
        }

        res.setHeader('X-RateLimit-Limit', limit)
        res.setHeader('X-RateLimit-Remaining', limit - current)

        next()
    } catch (error) {
        console.error('Rate limiter error:', error)
        next()
    }
}

module.exports = rateLimiter

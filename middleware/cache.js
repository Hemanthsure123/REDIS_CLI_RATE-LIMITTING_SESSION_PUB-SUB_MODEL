const redis = require('../config/redis')

const cacheMiddleware = (keyPrefix) => {
    return async (req, res, next) => {
        const cacheKey = req.params.id
            ? `${keyPrefix}:${req.params.id}`
            : keyPrefix

        try {
            const cachedData = await redis.get(cacheKey)

            if (cachedData) {
                console.log(`Cache HIT for key: ${cacheKey}`)
                return res.status(200).json({
                    success: true,
                    source: 'cache',
                    data: JSON.parse(cachedData)
                })
            }

            console.log(`Cache MISS for key: ${cacheKey}`)
            res.locals.cacheKey = cacheKey
            next()
        } catch (error) {
            console.error('Cache middleware error:', error)
            next()
        }
    }
}

module.exports = cacheMiddleware
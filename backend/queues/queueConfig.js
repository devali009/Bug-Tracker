require('dotenv').config()

const redisConfig = {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT || 6379)
}

if (process.env.REDIS_PASSWORD) {
    redisConfig.password = process.env.REDIS_PASSWORD
}

const QUEUE_NAME = 'email-notifications'

module.exports = {
    redisConfig,
    QUEUE_NAME
}
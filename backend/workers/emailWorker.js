require('dotenv').config()

const Queue = require('bee-queue')

const { redisConfig, QUEUE_NAME } = require('../queues/queueConfig')
const { sendEmail } = require('../services/emailService')

const emailQueue = new Queue(QUEUE_NAME, {
    redis: redisConfig,
    isWorker: true
})

emailQueue.on('ready', () => {
    console.log('Email worker is ready')
})

emailQueue.on('error', (error) => {
    console.error('Email worker error:', error.message)
})

emailQueue.on('failed', (job, error) => {
    console.error(`Email job ${job.id} failed:`, error.message)
})

emailQueue.process(5, async (job) => {
    console.log('Processing email job:', job.id)

    const result = await sendEmail(job.data)

    console.log('Email job completed:', job.id)

    return result.messageId
})

const shutdown = async () => {
    console.log('Shutting down email worker...')

    await emailQueue.close()

    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
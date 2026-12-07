const Queue = require('bee-queue')

const { redisConfig, QUEUE_NAME } = require('./queueConfig')

const emailQueue = new Queue(QUEUE_NAME, {
    redis: redisConfig,
    isWorker: false
})

emailQueue.on('error', (error) => {
    console.error('Email queue error:', error.message)
})

const addEmail = async ({ to, subject, text }) => {
    const job = emailQueue.createJob({
        to,
        subject,
        text
    })

    await job
        .retries(3)
        .backoff('exponential', 5000)
        .save()

    console.log('Email job added:', job.id)

    return job
}

module.exports = {
    addEmail,
    emailQueue
}
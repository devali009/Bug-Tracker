const nodemailer = require('nodemailer')

let transporter = null
let testAccount = null

const getTransporter = async () => {
    if (transporter) {
        return transporter
    }

    testAccount = await nodemailer.createTestAccount()

    transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass
        }
    })

    console.log('Ethereal email account:', testAccount.user)

    return transporter
}

const sendEmail = async ({ to, subject, text }) => {
    const emailTransporter = await getTransporter()

    const info = await emailTransporter.sendMail({
        from: `Bug Tracker <${testAccount.user}>`,
        to,
        subject,
        text
    })

    const previewUrl = nodemailer.getTestMessageUrl(info)

    console.log('Email sent:', info.messageId)
    console.log('Email preview:', previewUrl)

    return info
}

module.exports = { sendEmail }

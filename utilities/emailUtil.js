const { addEmail } = require('../queues/emailQueue')

const queueEmail = async (emailData) => {
    try {
        await addEmail(emailData)
    } catch (error) {
        console.error('Failed to queue email:', error.message)
    }
}

const notifyProjectAssignment = async (user, project) => {
    if (!user.email) return

    await queueEmail({
        to: user.email,
        subject: 'New Project Assignment',
        text: `Hello ${user.name},

You have been assigned to the project "${project.name}".

You can now access this project through Bug Tracker.

Regards,
Bug Tracker Team`
    })
}

const notifyTicketAssignment = async (developer, ticket, project) => {
    if (!developer.email) return

    await queueEmail({
        to: developer.email,
        subject: 'New Ticket Assigned',
        text: `Hello ${developer.name},

A new ticket has been assigned to you.

Ticket: ${ticket.title}
Type: ${ticket.type}
Status: ${ticket.status}
Project: ${project.name}

Please log in to Bug Tracker to review the ticket.

Regards,
Bug Tracker Team`
    })
}

module.exports = {
    notifyProjectAssignment,
    notifyTicketAssignment
}
const TicketConstants = {
    TYPES: {
        BUG: 'bug',
        FEATURE: 'feature'
    },

    STATUSES: {
        NEW: 'new',
        STARTED: 'started',
        COMPLETED: 'completed',
        RESOLVED: 'resolved'
    },

    ALLOWED_STATUSES: {
        bug: ['new', 'started', 'resolved'],
        feature: ['new', 'started', 'completed']
    },

    MESSAGES: {
        CREATE_FAILED: 'Something went wrong while creating the ticket',
        FETCH_FAILED: 'Something went wrong while fetching tickets',
        FETCH_ONE_FAILED: 'Something went wrong while fetching the ticket',
        UPDATE_FAILED: 'Something went wrong while updating the ticket',
        DELETE_FAILED: 'Something went wrong while deleting the ticket',
        DUPLICATE_TICKET: 'A ticket with this title already exists in this project'
    }
}

module.exports = TicketConstants
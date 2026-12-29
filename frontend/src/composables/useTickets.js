import { ref } from 'vue'
import ticketService from '../services/ticketService'

export default function useTickets() {
    const tickets = ref([])

    const pagination = ref({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 6,
        hasNextPage: false,
        hasPreviousPage: false
    })

    const loadingTickets = ref(false)
    const creatingTicket = ref(false)

    const updatingStatus = ref(false)
    const statusError = ref('')

    const deletingTicket = ref(false)
    const deleteError = ref('')    

    const error = ref('')
    const ticketError = ref('')

    let latestRequest = 0

    const fetchTickets = async (projectId, page = 1, search, status) => {
        const request = ++latestRequest

        try {
            loadingTickets.value = true
            error.value = ''

            const response = await ticketService.getProjectTickets(
                projectId,
                page,
                pagination.value.limit,
                search,
                status
            )

            if (request !== latestRequest) return

            tickets.value = response.tickets
            pagination.value = response.pagination

            return true
        } catch (err) {
            if (request !== latestRequest) return

            error.value =
                err.response?.data?.message || 'Unable to load tickets'

            return false
        } finally {
            if (request === latestRequest) loadingTickets.value = false
        }
    }

    const updateTicketStatus = async (projectId, ticketId, status) => {
        updatingStatus.value = true
        statusError.value = ''

        try {
            await ticketService.updateTicket(
                projectId,
                ticketId,
                { status }
            )

            return true
        } catch (err) {
            statusError.value =
                err.response?.data?.message ||
                'Unable to update ticket status'

            return false
        } finally {
            updatingStatus.value = false
        }
    }

    const createTicket = async (projectId, formData) => {
        try {
            creatingTicket.value = true
            ticketError.value = ''

            await ticketService.createTicket(projectId, formData)

            return true
        } catch (err) {
            ticketError.value =
                err.response?.data?.message || 'Unable to create ticket'

            return false
        } finally {
            creatingTicket.value = false
        }
    }

    const deleteTicket = async (projectId, ticketId) => {
        if (deletingTicket.value) return false

        try {
            deletingTicket.value = true
            deleteError.value = ''

            await ticketService.deleteTicket(projectId, ticketId)

            return true
        } catch (err) {
            deleteError.value =
                err.response?.data?.message || 'Unable to delete ticket'

            return false
        } finally {
            deletingTicket.value = false
        }
    }    

    return {
        tickets,
        pagination,
        loadingTickets,
        creatingTicket,
        error,
        ticketError,
        fetchTickets,
        createTicket,
        updatingStatus,
        statusError,
        updateTicketStatus,
        deletingTicket,
        deleteError,
        deleteTicket       
    }
}

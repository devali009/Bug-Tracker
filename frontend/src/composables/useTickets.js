import { ref } from 'vue'
import ticketService from '../services/ticketService'

export default function useTickets() {
    const tickets = ref([])

    const pagination = ref({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 3,
        hasNextPage: false,
        hasPreviousPage: false
    })

    const loadingTickets = ref(false)
    const creatingTicket = ref(false)

    const error = ref('')
    const ticketError = ref('')

    const fetchTickets = async (projectId, page = 1) => {
        try {
            loadingTickets.value = true
            error.value = ''

            const response = await ticketService.getProjectTickets(
                projectId,
                page,
                pagination.value.limit
            )

            tickets.value = response.tickets
            pagination.value = response.pagination

            return true
        } catch (err) {
            error.value =
                err.response?.data?.message || 'Unable to load tickets'

            return false
        } finally {
            loadingTickets.value = false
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

    return {
        tickets,
        pagination,
        loadingTickets,
        creatingTicket,
        error,
        ticketError,
        fetchTickets,
        createTicket
    }
}

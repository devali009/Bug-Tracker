import api from './api'

const getProjectTickets = async (projectId, page = 1, limit = 6, search, status) => {
    const response = await api.get(`/projects/${projectId}/tickets`, {
        params: { page, limit, search, status }
    })

    return response.data
}

const getTicketById = async (projectId, ticketId) => {
    const response = await api.get(
        `/projects/${projectId}/tickets/${ticketId}`
    )

    return response.data
}

const createTicket = async (projectId, formData) => {
    const response = await api.post(
        `/projects/${projectId}/tickets`,
        formData
    )

    return response.data
}

const updateTicket = async (projectId, ticketId, formData) => {
    const response = await api.patch(
        `/projects/${projectId}/tickets/${ticketId}`,
        formData
    )

    return response.data
}

const deleteTicket = async (projectId, ticketId) => {
    const response = await api.delete(
        `/projects/${projectId}/tickets/${ticketId}`
    )

    return response.data
}

export default {
    getProjectTickets,
    getTicketById,
    createTicket,
    updateTicket,
    deleteTicket
}
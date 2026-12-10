import { ref } from 'vue'

import projectService from '../services/projectService'
import ticketService from '../services/ticketService'

export default function useTicketDetails() {
    const ticket = ref(null)
    const projectName = ref('')
    const members = ref([])

    const loading = ref(false)
    const saving = ref(false)
    const error = ref('')

    const fetchTicket = async (projectId, ticketId) => {
        try {
            loading.value = true
            error.value = ''

            const [ticketData, projectData, membersData] = await Promise.all([
                ticketService.getTicketById(projectId, ticketId),
                projectService.getProject(projectId),
                projectService.getProjectMembers(projectId)
            ])

            ticket.value = ticketData
            projectName.value = projectData.name
            members.value = membersData

            return true
        } catch (err) {
            error.value = err.response?.data?.message ||
                'Unable to load ticket'

            return false
        } finally {
            loading.value = false
        }
    }

    const updateTicket = async (projectId, ticketId, formData) => {
        try {
            saving.value = true
            error.value = ''

            const response = await ticketService.updateTicket(
                projectId,
                ticketId,
                formData
            )

            ticket.value = response.ticket

            return true
        } catch (err) {
            error.value = err.response?.data?.message ||
                'Unable to update ticket'

            return false
        } finally {
            saving.value = false
        }
    }

    return {
        ticket,
        projectName,
        members,
        loading,
        saving,
        error,
        fetchTicket,
        updateTicket
    }
}

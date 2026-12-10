export const getStatusLabel = (status) => {
    if (status === 'new') return 'Pending'
    if (status === 'started') return 'In progress'
    return 'Closed'
}

export const getStatusClass = (status) => {
    if (status === 'new') return 'status-pending'
    if (status === 'started') return 'status-progress'
    return 'status-closed'
}

export const getDeveloperName = (members, id) => {
    const developer = members.find(
        member => Number(member.id) === Number(id)
    )

    return developer?.name || 'Not assigned'
}

export const getDeveloperInitials = (members, id) => {
    const name = getDeveloperName(members, id)

    if (name === 'Not assigned') return '?'

    return name
        .split(' ')
        .map(part => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
}

export const formatDate = (date) => {
    if (!date) return 'Not set'

    return new Date(date).toLocaleDateString('en-GB')
}

export const createTicketFormData = (ticketForm, screenshot) => {
    const formData = new FormData()

    formData.append('title', ticketForm.title)
    formData.append('description', ticketForm.description)
    formData.append('type', ticketForm.type)
    formData.append('status', ticketForm.status)
    formData.append('assigned_to', ticketForm.assigned_to)
    formData.append('assigned_qa', ticketForm.assigned_qa)

    if (ticketForm.deadline) {
        formData.append('deadline', ticketForm.deadline)
    }

    if (screenshot) {
        formData.append('screenshot', screenshot)
    }

    return formData
}

export const getTicketDisplayData = (ticket, members) => {
    return {
        ...ticket,
        statusLabel: getStatusLabel(ticket.status),
        statusClass: getStatusClass(ticket.status),
        deadline: formatDate(ticket.deadline),
        developerName: getDeveloperName(members, ticket.assigned_to),
        developerInitials: getDeveloperInitials(members, ticket.assigned_to)
    }
}

export const getMemberName = (members, id) => {
    return members.find(
        member => Number(member.id) === Number(id)
    )?.name || 'Not assigned'
}

export const formatTicketDate = (date) => {
    if (!date) return 'Not set'

    return new Date(date).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    })
}

export const populateTicketEditForm = (form, ticket) => {
    form.title = ticket.title
    form.description = ticket.description || ''
    form.type = ticket.type
    form.status = ticket.status
    form.deadline = ticket.deadline
        ? ticket.deadline.split('T')[0]
        : ''
    form.assigned_to = ticket.assigned_to || ''
    form.assigned_qa = ticket.assigned_qa || ''
}

export const createTicketUpdateFormData = (
    form,
    screenshot,
    isManager,
    isDeveloper
) => {
    const formData = new FormData()

    formData.append('title', form.title)
    formData.append('description', form.description)
    formData.append('type', form.type)
    formData.append('status', form.status)

    if (form.deadline) {
        formData.append('deadline', form.deadline)
    }

    if (isManager) {
        formData.append('assigned_to', form.assigned_to)
    }

    if (isDeveloper || isManager) {
        formData.append('assigned_qa', form.assigned_qa)
    }

    if (screenshot) {
        formData.append('screenshot', screenshot)
    }

    return formData
}

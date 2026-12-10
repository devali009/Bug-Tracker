<script setup>
import Button from 'primevue/button'

defineProps({
    tickets: {
        type: Array,
        required: true
    }
})

const emit = defineEmits(['open'])
</script>

<template>
    <div class="tickets-table-wrapper">
        <table class="tickets-table">

            <thead>
                <tr>
                    <th>BUG DETAILS</th>
                    <th>STATUS</th>
                    <th>DUE DATE</th>
                    <th>ASSIGNED TO</th>
                    <th>ACTION</th>
                </tr>
            </thead>

            <tbody>
                <tr
                    v-for="ticket in tickets"
                    :key="ticket.id"
                >
                    <td>
                        <div class="bug-title">
                            <span
                                class="bug-dot"
                                :class="getStatusClass(ticket.status)"
                            ></span>

                            <span>{{ ticket.title }}</span>
                        </div>
                    </td>

                    <td>
                        <span
                            class="status-badge"
                            :class="getStatusClass(ticket.status)"
                        >
                            {{ getStatusLabel(ticket.status) }}
                        </span>
                    </td>

                    <td>
                        <span class="table-date">
                            <i class="pi pi-calendar"></i>
                            {{ formatDate(ticket.deadline) }}
                        </span>
                    </td>

                    <td>
                        <div class="table-assignee">
                            <span class="assignee-avatar">
                                {{ getDeveloperInitials(ticket.assigned_to) }}
                            </span>

                            {{ getDeveloperName(ticket.assigned_to) }}
                        </div>
                    </td>

                    <td>
                        <Button
                            icon="pi pi-ellipsis-v"
                            class="table-action-button"
                            aria-label="View ticket details"
                            @click="emit('open', ticket)"
                        />
                    </td>
                </tr>
            </tbody>

        </table>
    </div>
</template>

<script>
const getStatusLabel = (status) => {
    const labels = {
        new: 'Pending',
        started: 'In progress',
        completed: 'Closed',
        resolved: 'Closed'
    }

    return labels[status] || status
}

const getStatusClass = (status) => {
    if (status === 'new') return 'status-pending'
    if (status === 'started') return 'status-progress'

    return 'status-closed'
}

const formatDate = (date) => {
    if (!date) return 'Not set'

    return new Date(date).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}

const getDeveloperName = (ticket) => {
    return ticket.members?.find(
        member => Number(member.id) === Number(ticket.assigned_to)
    )?.name || 'Not assigned'
}

const getDeveloperInitials = (ticket) => {
    const name = getDeveloperName(ticket)

    if (name === 'Not assigned') return '?'

    return name
        .split(' ')
        .map(part => part[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
}
</script>

<style scoped>
.tickets-table-wrapper {
    width: 100%;
    overflow-x: auto;
    border: 1px solid #e5e8eb;
}

.tickets-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    background: #ffffff;
}

.tickets-table thead {
    background: #f8fafb;
}

.tickets-table th {
    height: 50px;
    padding: 0 17px;
    color: #555b62;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
    border-bottom: 1px solid #e5e8eb;
}

.tickets-table td {
    height: 48px;
    padding: 7px 17px;
    color: #777d83;
    font-size: 13px;
    border-bottom: 1px solid #e8e8e8;
}

.tickets-table tbody tr:last-child td {
    border-bottom: none;
}

.tickets-table tbody tr:hover {
    background: #fafcff;
}

.bug-title {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 280px;
}

.bug-dot {
    width: 9px;
    height: 9px;
    flex-shrink: 0;
    border-radius: 50%;
}

.bug-dot.status-pending {
    background: #ed5d70;
}

.bug-dot.status-progress {
    background: #3478e5;
}

.bug-dot.status-closed {
    background: #00b494;
}

.table-date,
.table-assignee {
    display: flex;
    align-items: center;
    gap: 10px;
    white-space: nowrap;
}

.table-date i {
    color: #527a9b;
    font-size: 17px;
}

.table-assignee .assignee-avatar {
    width: 25px;
    height: 25px;
}

.assignee-avatar {
    width: 27px;
    height: 27px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #173c52;
    color: #ffffff;
    font-size: 10px;
    font-weight: 600;
}

.table-action-button {
    width: 30px !important;
    height: 30px !important;
    padding: 0 !important;
    background: transparent !important;
    border: none !important;
    color: #858b91 !important;
    box-shadow: none !important;
}
</style>
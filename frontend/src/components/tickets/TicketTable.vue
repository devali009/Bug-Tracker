<script setup>
import Button from 'primevue/button'

defineProps({
    tickets: {
        type: Array,
        required: true
    }
})

const emit = defineEmits(['open', 'action'])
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
                                :class="ticket.statusClass"
                            ></span>

                            <span>{{ ticket.title }}</span>
                        </div>
                    </td>

                    <td>
                        <span
                            class="status-badge"
                            :class="ticket.statusClass"
                        >
                            {{ ticket.statusLabel }}
                        </span>
                    </td>

                    <td>
                        <span class="table-date">
                            <i class="pi pi-calendar"></i>
                            {{ ticket.deadline }}
                        </span>
                    </td>

                    <td>
                        <div class="table-assignee">
                            <span class="assignee-avatar">
                                {{ ticket.developerInitials }}
                            </span>

                            {{ ticket.developerName }}
                        </div>
                    </td>

                    <td>
                        <Button
                            icon="pi pi-ellipsis-h"
                            class="action-btn"
                            text
                            rounded
                            aria-label="Ticket actions"
                            @click.stop="emit('action', $event, ticket)"
                        />
                    </td>
                </tr>
            </tbody>

        </table>
    </div>
</template>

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

.action-btn {
    width: 28px !important;
    height: 28px !important;
    padding: 0 !important;
    background: transparent !important;
    border: none !important;
    color: #858b91 !important;
    box-shadow: none !important;
}

.action-btn:hover {
    background: #e9edf2 !important;
}

</style>
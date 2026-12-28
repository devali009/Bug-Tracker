<script setup>
import Button from 'primevue/button'

defineProps({
    ticket: {
        type: Object,
        required: true
    }
})

const emit = defineEmits(['open', 'action'])
</script>

<template>
    <article class="ticket-grid-card">

        <div class="grid-card-header">

            <div class="grid-card-heading">

                <h3>{{ ticket.title }}</h3>

                <Button
                    icon="pi pi-ellipsis-h"
                    class="action-btn"
                    text
                    rounded
                    aria-label="Ticket actions"
                    @click.stop="emit('action', $event, ticket)"
                />

            </div>

            <span class="status-badge" :class="ticket.statusClass">
                {{ ticket.statusLabel }}
            </span>

        </div>

        <div class="grid-card-details">

            <div class="detail-row">
                <span>Due Date</span>

                <strong>
                    <i class="pi pi-calendar"></i>
                    {{ ticket.deadline }}
                </strong>
            </div>

            <div class="detail-row">
                <span>Assigned To</span>

                <strong class="assigned-user">

                    <span class="assignee-avatar">
                        {{ ticket.developerInitials }}
                    </span>

                    {{ ticket.developerName }}

                </strong>
            </div>

        </div>

        <div class="grid-card-footer">

            <Button
                label="View Details"
                class="view-details-button"
                @click="emit('open', ticket)"
            />

        </div>

    </article>
</template>

<style scoped>

.ticket-grid-card {
    min-width: 0;
    border: 1px solid #e3e6e9;
    border-radius: 4px;
    background: #f9fafb;
    overflow: hidden;
}

.grid-card-header {
    min-height: 86px;
    padding: 17px 18px;
    border-bottom: 1px solid #e5e8eb;
}

.grid-card-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 13px;
}

.grid-card-heading h3 {
    margin: 0;
    min-width: 0;
    overflow-wrap: anywhere;
    color: #17191c;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.4;
}


.action-btn {
    width: 28px !important;
    height: 28px !important;
    padding: 0 !important;
    flex-shrink: 0;
    margin-top: -3px;
    color: #292e33 !important;
    background: transparent !important;
    border: none !important;
}

.action-btn:hover {
    background: #e9edf2 !important;
}

.status-badge {
    display: inline-block;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 500;
    white-space: nowrap;
}

.status-pending {
    color: #e65b69;
    background: #fff0f1;
}

.status-progress {
    color: #3478e5;
    background: #edf3ff;
}

.status-closed {
    color: #00a98d;
    background: #e9faf6;
}

.grid-card-details {
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 17px;
}

.detail-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}

.detail-row > span {
    color: #63809a;
    font-size: 14px;
}

.detail-row strong {
    display: flex;
    align-items: center;
    gap: 9px;
    color: #17191c;
    font-size: 13px;
    font-weight: 500;
    text-align: right;
}

.detail-row strong i {
    font-size: 16px;
    color: #111111;
}

.assigned-user {
    max-width: 65%;
    overflow: hidden;
    text-overflow: ellipsis;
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

.grid-card-footer {
    padding: 12px 18px 16px;
    border-top: 1px solid #e5e8eb;
}

.view-details-button {
    width: 100%;
    height: 35px;
    justify-content: center;
    background: #e9edf2 !important;
    border: none !important;
    border-radius: 5px !important;
    color: #111111 !important;
    font-size: 12px !important;
    font-weight: 600 !important;
}

.view-details-button:hover {
    background: #dce3eb !important;
}

</style>
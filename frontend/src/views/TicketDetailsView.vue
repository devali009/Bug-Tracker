<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import Button from 'primevue/button'
import Tag from 'primevue/tag'

import TicketInformation from '../components/tickets/TicketInformation.vue'
import EditTicketForm from '../components/tickets/EditTicketForm.vue'

import useTicketDetails from '../composables/useTicketDetails'

import {
    getMemberName,
    formatTicketDate,
    populateTicketEditForm,
    createTicketUpdateFormData
} from '../utils/ticketHelpers'

const route = useRoute()
const router = useRouter()

const editing = ref(false)
const screenshot = ref(null)

const user = JSON.parse(localStorage.getItem('user') || 'null')

const isManager = user?.user_type === 'manager'
const isDeveloper = user?.user_type === 'dev'
const isQA = user?.user_type === 'qa'

const editForm = reactive({
    title: '',
    description: '',
    type: 'bug',
    status: 'new',
    deadline: '',
    assigned_to: '',
    assigned_qa: ''
})

const {
    ticket,
    projectName,
    members,
    loading,
    saving,
    error,
    fetchTicket: fetchTicketDetails,
    updateTicket: saveTicket
} = useTicketDetails()


const canEdit = computed(() => {
    if (!ticket.value) return false

    if (isManager) return true

    if (isDeveloper) {
        return Number(ticket.value.assigned_to) === Number(user.id)
    }

    if (isQA) {
        return Number(ticket.value.assigned_qa) === Number(user.id)
    }

    return false
})

const developers = computed(() => {
    return members.value.filter(
        member => member.user_type === 'dev'
    )
})

const qaMembers = computed(() => {
    return members.value.filter(
        member => member.user_type === 'qa'
    )
})

const availableStatuses = computed(() => {
    return editForm.type === 'bug'
        ? ['new', 'started', 'resolved']
        : ['new', 'started', 'completed']
})

const statusSeverity = computed(() => {
    if (!ticket.value) return 'secondary'

    if (
        ticket.value.status === 'completed' ||
        ticket.value.status === 'resolved'
    ) {
        return 'success'
    }

    if (ticket.value.status === 'started') {
        return 'info'
    }

    return 'warn'
})


watch(() => editForm.type, () => {
    editForm.status = 'new'
})


const fetchTicket = () => {
    fetchTicketDetails(
        route.params.projectId,
        route.params.ticketId
    )
}

const startEditing = () => {
    populateTicketEditForm(editForm, ticket.value)

    screenshot.value = null
    error.value = ''
    editing.value = true
}

const handleScreenshot = (event) => {
    screenshot.value = event.target.files[0] || null
}

const updateTicket = async () => {
    const formData = createTicketUpdateFormData(
        editForm,
        screenshot.value,
        isManager,
        isDeveloper
    )

    const success = await saveTicket(
        route.params.projectId,
        route.params.ticketId,
        formData
    )

    if (success) {
        editing.value = false
    }
}

const cancelEditing = () => {
    editing.value = false
    screenshot.value = null
    error.value = ''
}

const goBack = () => {
    router.push(`/projects/${route.params.projectId}`)
}

onMounted(fetchTicket)
</script>

<template>
    <div class="dashboard">

        <header class="dashboard-header">

            <div>
                <RouterLink to="/dashboard" class="brand-link">
                    <h2>Bug Tracker</h2>
                </RouterLink>

                <p>Ticket workspace</p>
            </div>

            <Button
                label="Back to Project"
                icon="pi pi-arrow-left"
                severity="secondary"
                outlined
                @click="goBack"
            />

        </header>

        <main class="dashboard-content ticket-page">

            <div v-if="loading" class="loading-state">
                <i class="pi pi-spin pi-spinner"></i>
                <p>Loading ticket details...</p>
            </div>

            <div v-else-if="error && !ticket" class="page-error">
                <i class="pi pi-exclamation-circle"></i>
                <p>{{ error }}</p>

                <Button
                    label="Back to Project"
                    icon="pi pi-arrow-left"
                    @click="goBack"
                />
            </div>

            <template v-else-if="ticket">

                <div class="ticket-heading">

                    <div class="ticket-heading-info">

                        <div class="ticket-breadcrumb">
                            <i class="pi pi-folder"></i>
                            <span>{{ projectName }}</span>
                            <i class="pi pi-angle-right"></i>
                            <span>Ticket Details</span>
                        </div>

                        <h1>{{ ticket.title }}</h1>

                        <div class="ticket-badges">

                            <Tag
                                :value="ticket.type"
                                severity="info"
                            />

                            <Tag
                                :value="ticket.status"
                                :severity="statusSeverity"
                            />

                        </div>

                    </div>

                    <Button
                        v-if="canEdit && !editing"
                        label="Edit Ticket"
                        icon="pi pi-pencil"
                        @click="startEditing"
                    />

                </div>

                <p v-if="error" class="error-message">
                    {{ error }}
                </p>

                <TicketInformation
                    v-if="!editing"
                    :ticket="ticket"
                    :developer-name="getMemberName(members, ticket.assigned_to)"
                    :qa-name="getMemberName(members, ticket.assigned_qa)"
                    :deadline="formatTicketDate(ticket.deadline)"
                    :created-date="formatTicketDate(ticket.createdAt)"
                />

                <EditTicketForm
                    v-else
                    :edit-form="editForm"
                    :developers="developers"
                    :qa-members="qaMembers"
                    :available-statuses="availableStatuses"
                    :is-manager="isManager"
                    :is-developer="isDeveloper"
                    :saving="saving"
                    :screenshot="screenshot"
                    @update="updateTicket"
                    @cancel="cancelEditing"
                    @screenshot-change="handleScreenshot"
                />

            </template>

        </main>

    </div>
</template>

<style scoped>

.ticket-page {
    padding-top: 32px;
    padding-bottom: 50px;
}


.ticket-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 28px;
}

.ticket-heading-info h1 {
    margin: 12px 0 14px;
    color: #20252b;
    font-size: 30px;
    font-weight: 700;
    line-height: 1.3;
}

.ticket-breadcrumb {
    display: flex;
    align-items: center;
    gap: 9px;
    color: #7b8490;
    font-size: 14px;
}

.ticket-breadcrumb i:first-child {
    color: #0787ed;
}

.ticket-badges {
    display: flex;
    align-items: center;
    gap: 10px;
}


.loading-state,
.page-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    min-height: 300px;
    color: #7b8490;
    text-align: center;
}

.loading-state i,
.page-error > i {
    color: #0787ed;
    font-size: 30px;
}

.page-error p {
    margin: 0;
}
</style>

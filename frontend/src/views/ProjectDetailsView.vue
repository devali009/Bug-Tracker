<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import Button from 'primevue/button'
import Popover from 'primevue/popover'

import projectService from '../services/projectService'
import useDebouncedSearch from '../composables/useDebouncedSearch'
import useTickets from '../composables/useTickets'
import TicketCard from '../components/tickets/TicketCard.vue'
import TicketTable from '../components/tickets/TicketTable.vue'
import CreateTicketDialog from '../components/tickets/CreateTicketDialog.vue'
import DeleteTicketDialog from '../components/tickets/DeleteTicketDialog.vue'
import TicketToolbar from '../components/tickets/TicketToolbar.vue'
import AppHeader from '../components/common/AppHeader.vue'
import Pagination from '../components/common/Pagination.vue'


import {
    createTicketFormData,
    getTicketDisplayData,
    canDeleteTicket
} from '../utils/ticketHelpers'

const route = useRoute()
const router = useRouter()

const user = JSON.parse(localStorage.getItem('user') || 'null')

const isManager = user?.user_type === 'manager'
const isQA = user?.user_type === 'qa'

const project = ref(null)
const members = ref([])

const loading = ref(false)
const error = ref('')

const actionPopover = ref(null)
const selectedTicket = ref(null)

const {
    tickets,
    pagination,
    loadingTickets,
    creatingTicket,
    error: ticketsError,
    ticketError,
    fetchTickets,
    createTicket: saveTicket,
    updatingStatus,
    statusError,
    updateTicketStatus,
    deletingTicket,
    deleteError,
    deleteTicket: removeTicket
} = useTickets()

const showCreateDialog = ref(false)
const screenshot = ref(null)

const showDeleteDialog = ref(false)
const ticketToDelete = ref(null)

const ticketForm = reactive({
    title: '',
    description: '',
    type: 'bug',
    status: 'new',
    deadline: '',
    assigned_to: '',
    assigned_qa: ''
})

const searchQuery = ref('')
const debouncedSearch = useDebouncedSearch(searchQuery)
const selectedStatus = ref('all')
const viewMode = ref('grid')

const ticketStatuses = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Pending', value: 'new' },
    { label: 'In progress', value: 'started' },
    { label: 'Closed', value: 'closed' }
]

const openActionPopover = (event, ticket) => {
    statusError.value = ''

    selectedTicket.value = tickets.value.find(
        item => item.id === ticket.id
    )

    if (!selectedTicket.value) return

    actionPopover.value?.toggle(event)
}

const changeTicketStatus = async (status) => {
    const ticket = selectedTicket.value

    if (
        !ticket ||
        ticket.status === status ||
        updatingStatus.value
    ) {
        return
    }

    const success = await updateTicketStatus(
        route.params.projectId,
        ticket.id,
        status
    )

    if (success) {
        actionPopover.value?.hide()
        await loadTickets()
    }
}

const changePage = (page) => {
    router.push({
        query: {
            ...route.query,
            page: page === 1 ? undefined : String(page)
        }
    })
}

const developers = computed(() => {
    return members.value.filter(
        member => member.user_type === 'dev'
    )
})

const qas = computed(() => {
    return members.value.filter(
        member => member.user_type === 'qa'
    )
})

const availableStatuses = computed(() => {
    return ticketForm.type === 'bug'
        ? ['new', 'started', 'resolved']
        : ['new', 'started', 'completed']
})

const actionStatuses = computed(() => {
    if (!selectedTicket.value) return []

    return [
        {
            label: 'Pending',
            value: 'new',
            class: 'status-pending'
        },
        {
            label: 'In progress',
            value: 'started',
            class: 'status-progress'
        },
        {
            label: 'Closed',
            value: selectedTicket.value.type === 'bug'
                ? 'resolved'
                : 'completed',
            class: 'status-closed'
        }
    ]
})

const loadTickets = () => {
    return fetchTickets(
        route.params.projectId,
        Number(route.query.page) || 1,
        debouncedSearch.value,
        selectedStatus.value
    )
}

watch(
    () => route.params.projectId,
    async (projectId, oldProjectID, onCleanup) => {
        let active = true

        onCleanup(() => {
            active = false
        })

        project.value = null
        loading.value = true
        error.value = ''

        try {
            const response = await projectService.getProjectDetails(projectId)

            if (active) {
                project.value = response.project
                members.value = response.members
            }
        } catch (err) {
            if (active) {
                error.value =
                    err.response?.data?.message ||
                    'Unable to load project details'
            }
        } finally {
            if (active) loading.value = false
        }
    },
    { immediate: true }
)

watch(
    [
        () => route.params.projectId,
        () => route.query.page,
        debouncedSearch,
        selectedStatus
    ],
    (
        [, newPage, search, status],
        [, , previousSearch, previousStatus]
    ) => {
        const page = Number(newPage)

        const filtersChanged =
            previousSearch !== undefined &&
            (search !== previousSearch || status !== previousStatus)

        if (
            newPage !== undefined &&
            (filtersChanged || !Number.isInteger(page) || page < 1)
        ) {
            changePage(1)
            return
        }

        loadTickets()
    },
    { immediate: true }
)

const openTicket = (ticket) => {
    router.push(
        `/projects/${project.value.id}/tickets/${ticket.id}`
    )
}

const openCreateDialog = () => {
    ticketError.value = ''
    showCreateDialog.value = true
}

const hasDeletePermission = (ticket) => {
    return canDeleteTicket(
        ticket,
        user,
        project.value,
        members.value
    )
}

const openDeleteDialog = (ticket) => {
    if (!hasDeletePermission(ticket) || deletingTicket.value) return

    actionPopover.value?.hide()
    deleteError.value = ''
    ticketToDelete.value = ticket
    showDeleteDialog.value = true
}

const deleteTicket = async () => {
    const ticket = ticketToDelete.value

    if (!ticket || deletingTicket.value) return

    const projectId = route.params.projectId

    if (
        String(ticket.project_id) !== String(projectId) ||
        !hasDeletePermission(ticket)
    ) {
        showDeleteDialog.value = false
        ticketToDelete.value = null
        return
    }

    const success = await removeTicket(projectId, ticket.id)

    if (!success) return

    showDeleteDialog.value = false
    ticketToDelete.value = null

    if (route.params.projectId !== projectId) return

    const refreshed = await loadTickets()

    if (!refreshed || route.params.projectId !== projectId) return

    const currentPage = Number(route.query.page) || 1
    const lastPage = Math.max(1, pagination.value.totalPages)

    if (currentPage > lastPage) {
        changePage(lastPage)
    }
}

const handleScreenshot = (event) => {
    screenshot.value = event.target.files[0] || null
}

const resetTicketForm = () => {
    ticketForm.title = ''
    ticketForm.description = ''
    ticketForm.type = 'bug'
    ticketForm.status = 'new'
    ticketForm.deadline = ''
    ticketForm.assigned_to = ''
    ticketForm.assigned_qa = ''

    screenshot.value = null
}

const createTicket = async () => {
    const formData = createTicketFormData(
        ticketForm,
        screenshot.value
    )

    const success = await saveTicket(
        route.params.projectId,
        formData
    )

    if (success) {
        showCreateDialog.value = false
        resetTicketForm()
        await loadTickets()
    }
}
</script>

<template>
    <div class="project-page">

        <AppHeader :user="user" show-bugs />

        <main class="project-content">

            <p v-if="error" class="error-message">
                {{ error }}
            </p>

            <div v-if="loading" class="loading-state">
                Loading project...
            </div>

            <template v-else-if="project">

                <section class="page-heading">

                    <div>
                        <h1>{{ project.name }}</h1>
                        <p>All tickets listing</p>
                    </div>

                    <Button
                        v-if="isManager || isQA"
                        label="Add Ticket"
                        icon="pi pi-plus"
                        class="primary-button"
                        @click="openCreateDialog"
                    />

                </section>

                <TicketToolbar
                    v-model:search-query="searchQuery"
                    v-model:selected-status="selectedStatus"
                    v-model:view-mode="viewMode"
                    :statuses="ticketStatuses"
                />

                <p v-if="ticketsError" class="error-message">
                    {{ ticketsError }}
                </p>

                <div v-else-if="loadingTickets" class="loading-state">
                    Loading tickets...
                </div>

                <section
                    v-else-if="viewMode === 'grid' && tickets.length"
                    class="tickets-grid"
                >
                    <TicketCard
                        v-for="ticket in tickets"
                        :key="ticket.id"
                        :ticket="getTicketDisplayData(ticket, members)"
                        @open="openTicket(ticket)"
                        @action="openActionPopover"
                    />
                </section>

                <TicketTable
                    v-else-if="viewMode === 'list' && tickets.length"
                    :tickets="tickets.map(ticket => getTicketDisplayData(ticket, members))"
                    @open="openTicket"
                    @action="openActionPopover"
                />

                <section v-else class="empty-state">

                    <i class="pi pi-ticket"></i>

                    <h3>
                        {{
                            searchQuery.trim() || selectedStatus !== 'all'
                                ? 'No matching tickets'
                                : 'No tickets yet'
                        }}
                    </h3>

                    <p>
                        {{
                            searchQuery.trim() || selectedStatus !== 'all'
                                ? 'Try changing your search or status filter.'
                                : 'Tickets created for this project will appear here.'
                        }}
                    </p>

                </section>

                <Pagination
                    v-if="!loadingTickets && !ticketsError"
                    :pagination="pagination"
                    variant="project"
                    :item-count="tickets.length"
                    @change-page="changePage"
                />

            </template>

        </main>

        <Popover
            ref="actionPopover"
            class="ticket-action-popover"
        >
            <div v-if="selectedTicket" class="ticket-action-content">

                <h4>Change Status</h4>

                <div class="ticket-action-body">

                    <button
                        v-for="status in actionStatuses"
                        :key="status.value"
                        type="button"
                        class="status-option"
                        :class="{
                            'active-status': selectedTicket.status === status.value
                        }"
                        :disabled="updatingStatus"
                        @click="changeTicketStatus(status.value)"
                    >
                        <span
                            class="status-dot"
                            :class="status.class"
                        ></span>

                        <span>{{ status.label }}</span>

                        <i
                            v-if="selectedTicket.status === status.value"
                            class="pi pi-check status-check"
                        ></i>
                    </button>

                </div>

                <p v-if="updatingStatus" class="status-update-loading">
                    Updating status...
                </p>

                <p v-if="statusError" class="status-update-error">
                    {{ statusError }}
                </p>

                <div class="ticket-action-divider"></div>

                <button
                    type="button"
                    class="ticket-details-option"
                    @click="openTicket(selectedTicket)"
                >
                    <i class="pi pi-external-link"></i>
                    View Details
                </button>
                <button
                    v-if="hasDeletePermission(selectedTicket)"
                    type="button"
                    class="ticket-delete-option"
                    :disabled="deletingTicket"
                    @click="openDeleteDialog(selectedTicket)"
                >
                    <i class="pi pi-trash"></i>
                    Delete Ticket
                </button>

            </div>
        </Popover>

        <CreateTicketDialog
            v-model:visible="showCreateDialog"
            :ticket-form="ticketForm"
            :developers="developers"
            :qas="qas"
            :available-statuses="availableStatuses"
            :ticket-error="ticketError"
            :creating="creatingTicket"
            @create="createTicket"
            @screenshot-change="handleScreenshot"
        />

        <DeleteTicketDialog
            v-model:visible="showDeleteDialog"
            :ticket="ticketToDelete"
            :deleting="deletingTicket"
            :error="deleteError"
            @confirm="deleteTicket"
        />

    </div>
</template>

<style scoped>

.project-page {
    min-height: 100vh;
    background: #ffffff;
    color: #292e33;
}

.project-content {
    max-width: 1100px;
    margin: 0 auto;
    padding: 18px 24px 32px;
    box-sizing: border-box;
}

.page-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 8px 0 18px;
}

.page-heading h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    line-height: 1.2;
    color: #292e33;
}

.page-heading p {
    margin: 4px 0 0;
    color: #858990;
    font-size: 12px;
    line-height: 1.4;
}

.primary-button {
    background: #087ff0 !important;
    border: 1px solid #087ff0 !important;
    color: #ffffff !important;
    border-radius: 5px !important;
    padding: 8px 14px !important;
    font-size: 12px !important;
    font-weight: 500 !important;
    flex-shrink: 0;
}

.primary-button:hover {
    background: #006bd1 !important;
}

.tickets-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
}

.empty-state {
    min-height: 230px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: #858990;
}

.empty-state > i {
    font-size: 35px;
    margin-bottom: 12px;
    color: #aab4bd;
}

.empty-state h3 {
    margin: 0 0 8px;
    color: #343a40;
}

.empty-state p {
    margin: 0;
    font-size: 14px;
}

.loading-state {
    padding: 40px 0;
    text-align: center;
    color: #777d83;
}

.error-message {
    padding: 10px 14px;
    margin-bottom: 15px;
    border-radius: 5px;
    background: #fff0f1;
    color: #d74758;
    font-size: 13px;
}

:global(.ticket-action-popover.p-popover) {
    width: 260px;
    max-width: calc(100vw - 24px);
    background: #ffffff;
    border: 1px solid #e3e6e9;
    border-radius: 6px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

:global(.ticket-action-popover .p-popover-content) {
    padding: 18px;
}

:global(.ticket-action-popover::before),
:global(.ticket-action-popover::after) {
    display: none;
}

.ticket-action-content h4 {
    margin: 0 0 16px;
    font-size: 16px;
    font-weight: 600;
    color: #292e33;
}

.ticket-action-body {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.status-option {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 11px 10px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: #292e33;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
}

.status-option:hover {
    background: #f3f5f7;
}

.active-status {
    background: #f3f5f7;
}

.status-dot {
    width: 9px;
    height: 9px;
    flex-shrink: 0;
    border-radius: 50%;
}

.status-dot.status-pending {
    background: #e65b69;
}

.status-dot.status-progress {
    background: #3478e5;
}

.status-dot.status-closed {
    background: #00a98d;
}

.status-check {
    margin-left: auto;
    font-size: 12px;
    color: #087ff0;
}

.ticket-action-divider {
    border-top: 1px solid #e3e6e9;
    margin: 14px 0;
}

.ticket-details-option {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 10px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: #292e33;
    font-size: 13px;
    cursor: pointer;
}

.ticket-details-option:hover {
    background: #f3f5f7;
}

.ticket-delete-option {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 10px;
    margin-top: 4px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: #d74758;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
}

.ticket-delete-option:hover {
    background: #fff0f1;
}

.ticket-delete-option:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.status-option:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.status-update-loading {
    margin: 10px 0 0;
    color: #858990;
    font-size: 12px;
}

.status-update-error {
    margin: 10px 0 0;
    color: #d74758;
    font-size: 12px;
}

@media (max-width: 992px) {
    .tickets-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 600px) {
    .project-content {
        padding: 14px 16px 24px;
    }

    .page-heading {
        margin: 6px 0 16px;
    }

    .page-heading h1 {
        font-size: 22px;
    }

    .tickets-grid {
        grid-template-columns: 1fr;
    }
}

</style>
<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import Button from 'primevue/button'

import projectService from '../services/projectService'
import useTickets from '../composables/useTickets'
import useSearch from '../composables/useSearch'
import TicketCard from '../components/tickets/TicketCard.vue'
import TicketTable from '../components/tickets/TicketTable.vue'
import CreateTicketDialog from '../components/tickets/CreateTicketDialog.vue'
import TicketToolbar from '../components/tickets/TicketToolbar.vue'
import ProjectHeader from '../components/projects/ProjectHeader.vue'
import Pagination from '../components/common/Pagination.vue'

import {
    createTicketFormData,
    getTicketDisplayData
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

const {
    tickets,
    pagination,
    loadingTickets,
    creatingTicket,
    ticketError,
    fetchTickets,
    createTicket: saveTicket
} = useTickets()

const showCreateDialog = ref(false)

const screenshot = ref(null)

const ticketForm = reactive({
    title: '',
    description: '',
    type: 'bug',
    status: 'new',
    deadline: '',
    assigned_to: '',
    assigned_qa: ''
})

const selectedStatus = ref('all')
const viewMode = ref('grid')

const ticketStatuses = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Pending', value: 'new' },
    { label: 'In progress', value: 'started' },
    { label: 'Closed', value: 'closed' }
]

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


const {
    searchQuery,
    filteredItems: searchedTickets
} = useSearch(tickets, 'title')

const filteredTickets = computed(() => {
    return searchedTickets.value.filter(ticket => {
        if (selectedStatus.value === 'closed') {
            return ['completed', 'resolved'].includes(ticket.status)
        }

        if (selectedStatus.value === 'all') {
            return true
        }

        return ticket.status === selectedStatus.value
    })
})

// watch(searchQuery, () => {
//     if (pagination.value.currentPage !== 1) {
//         changePage(1)
//     }
// })


watch(selectedStatus, () => {
    if (pagination.value.currentPage !== 1) {
        changePage(1)
    }
})

const fetchProjectDetails = async () => {
    try {
        loading.value = true
        error.value = ''

        const projectId = route.params.projectId

        const response = await projectService.getProjectDetails(projectId)

        project.value = response.project
        members.value = response.members

        await fetchTickets(
            projectId,
            Number(route.query.page) || 1
        )
    } catch (err) {
        error.value =
            err.response?.data?.message ||
            'Unable to load project details'
    } finally {
        loading.value = false
    }
}

watch(
    () => route.query.page,
    (newPage) => {
        const page = Number(newPage)

        if (
            newPage !== undefined &&
            (!Number.isInteger(page) || page < 1)
        ) {
            changePage(1)
            return
        }

        if (project.value) {
            fetchTickets(
                route.params.projectId,
                page || 1
            )
        } else {
            fetchProjectDetails()
        }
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
        await fetchProjectDetails()
    }
}

</script>


<template>
    <div class="project-page">

        <ProjectHeader :user="user" />


        <main class="project-content">

            <p v-if="error" class="error-message">
                {{ error }}
            </p>


            <div v-if="loading || loadingTickets" class="loading-state">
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

                <section
                    v-if="viewMode === 'grid' && filteredTickets.length"
                    class="tickets-grid"
                >
                    <TicketCard
                        v-for="ticket in filteredTickets"
                        :key="ticket.id"
                        :ticket="getTicketDisplayData(ticket, members)"
                        @open="openTicket(ticket)"
                    />
                </section>

                    <TicketTable
                        v-else-if="viewMode === 'list' && filteredTickets.length"
                        :tickets="filteredTickets.map(ticket => getTicketDisplayData(ticket, members))"
                        @open="openTicket"
                    />

                <section
                    v-else
                    class="empty-state"
                >

                    <i class="pi pi-ticket"></i>

                    <h3>
                        {{
                            tickets.length
                                ? 'No matching tickets'
                                : 'No tickets yet'
                        }}
                    </h3>

                    <p>
                        {{
                            tickets.length
                                ? 'Try changing your search or status filter.'
                                : 'Tickets created for this project will appear here.'
                        }}
                    </p>

                </section>


                <Pagination
                    :pagination="pagination"
                    variant="project"
                    :item-count="tickets.length"
                    @change-page="changePage"
                />

            </template>

        </main>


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

    </div>
</template>


<style scoped>

/* PAGE */

.project-page {
    min-height: 100vh;
    background: #ffffff;
    color: #292e33;
    font-family: Arial, sans-serif;
}

.project-content {
    max-width: 1100px;
    margin: 0 auto;
    padding: 30px 0 50px;
}

/* PAGE HEADING */

.page-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 28px 0 36px;
}

.page-heading h1 {
    margin: 0;
    font-size: 32px;
    font-weight: 700;
    color: #292e33;
}

.page-heading p {
    margin: 7px 0 0;
    color: #858990;
    font-size: 14px;
}

.primary-button {
    background: #087ff0 !important;
    border: 1px solid #087ff0 !important;
    color: #ffffff !important;
    border-radius: 6px !important;
    padding: 10px 18px !important;
    font-size: 13px !important;
}

.primary-button:hover {
    background: #006bd1 !important;
}

/* GRID VIEW */

.tickets-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
}

/* EMPTY STATE */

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

/* ERROR MESSAGE */

.error-message {
    padding: 10px 14px;
    margin-bottom: 15px;
    border-radius: 5px;
    background: #fff0f1;
    color: #d74758;
    font-size: 13px;
}
</style>
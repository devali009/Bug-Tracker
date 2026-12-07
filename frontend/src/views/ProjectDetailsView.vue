<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'

import api from '../services/api'

const route = useRoute()
const router = useRouter()

const project = ref(null)
const tickets = ref([])

const loading = ref(false)
const error = ref('')

const user = JSON.parse(localStorage.getItem('user') || 'null')

const isManager = user?.user_type === 'manager'
const isQA = user?.user_type === 'qa'

const members = ref([])

const showCreateDialog = ref(false)
const creatingTicket = ref(false)
const ticketError = ref('')

const screenshot = ref(null)

const ticketForm = reactive({
    title: '',
    description: '',
    type: 'bug',
    status: 'new',
    deadline: '',
    assigned_to: ''
})

const developers = computed(() => {
    return members.value.filter(
        member => member.user_type === 'dev'
    )
})

const availableStatuses = computed(() => {
    if (ticketForm.type === 'bug') {
        return ['new', 'started', 'resolved']
    }

    return ['new', 'started', 'completed']
})

const fetchProjectDetails = async () => {
    try {
        loading.value = true
        error.value = ''

        const projectId = route.params.projectId

        const [projectsResponse, ticketsResponse, membersResponse] = await Promise.all([
            api.get('/projects'),
            api.get(`/projects/${projectId}/tickets`),
            api.get(`/projects/${projectId}/members`)            
        ])

        project.value = projectsResponse.data.find(
            item => Number(item.id) === Number(projectId)
        )

        if (!project.value) {
            error.value = 'Project not found'
            return
        }

        tickets.value = ticketsResponse.data
        members.value = membersResponse.data

    } catch (err) {
        error.value = err.response?.data?.message ||
            'Unable to load project details'
    } finally {
        loading.value = false
    }
}

const goBack = () => {
    router.push('/dashboard')
}

const openTicket = (ticket) => {
    router.push(`/projects/${project.value.id}/tickets/${ticket.id}`)
}

const openCreateDialog = () => {
    ticketError.value = ''
    showCreateDialog.value = true
}

const handleScreenshot = (event) => {
    screenshot.value = event.target.files[0] || null
}

const createTicket = async () => {
    try {
        creatingTicket.value = true
        ticketError.value = ''

        const formData = new FormData()

        formData.append('title', ticketForm.title)
        formData.append('description', ticketForm.description)
        formData.append('type', ticketForm.type)
        formData.append('status', ticketForm.status)
        formData.append('assigned_to', ticketForm.assigned_to)

        if (ticketForm.deadline) {
            formData.append('deadline', ticketForm.deadline)
        }

        if (screenshot.value) {
            formData.append('screenshot', screenshot.value)
        }

        await api.post(
            `/projects/${route.params.projectId}/tickets`,
            formData
        )

        showCreateDialog.value = false

        ticketForm.title = ''
        ticketForm.description = ''
        ticketForm.type = 'bug'
        ticketForm.status = 'new'
        ticketForm.deadline = ''
        ticketForm.assigned_to = ''

        screenshot.value = null

        await fetchProjectDetails()

    } catch (err) {
        ticketError.value = err.response?.data?.message ||
            'Unable to create ticket'
    } finally {
        creatingTicket.value = false
    }
}

onMounted(() => {
    fetchProjectDetails()
})
</script>

<template>
    <div class="dashboard">

        <header class="dashboard-header">
            <div>
                <h2>Bug Tracker</h2>
                <p>Project workspace</p>
            </div>

            <Button
                label="Back to Dashboard"
                icon="pi pi-arrow-left"
                severity="secondary"
                @click="goBack"
            />
        </header>

        <main class="dashboard-content">

            <p v-if="error" class="error-message">
                {{ error }}
            </p>

            <p v-if="loading">Loading project...</p>

            <template v-else-if="project">

                <div class="projects-heading">
                    <div>
                        <h1>{{ project.name }}</h1>
                        <p>Project Tickets</p>
                    </div>

                    <Button
                        v-if="isManager || isQA"
                        label="Create Ticket"
                        icon="pi pi-plus"
                        @click="openCreateDialog"
                    />
                </div>

                <div v-if="tickets.length" class="tickets-grid">

                    <Card
                        v-for="ticket in tickets"
                        :key="ticket.id"
                        class="ticket-card"
                        @click="openTicket(ticket)"
                    >
                        <template #title>
                            {{ ticket.title }}
                        </template>

                        <template #content>
                            <div class="ticket-info">
                                <Tag
                                    :value="ticket.type"
                                    severity="info"
                                />

                                <Tag
                                    :value="ticket.status"
                                    :severity="
                                        ticket.status === 'completed' ||
                                        ticket.status === 'resolved'
                                            ? 'success'
                                            : 'warn'
                                    "
                                />
                            </div>

                            <p>
                                Developer ID: {{ ticket.assigned_to || 'Not assigned' }}
                            </p>

                            <p>
                                Deadline:
                                {{ ticket.deadline
                                    ? new Date(ticket.deadline).toLocaleDateString()
                                    : 'Not set'
                                }}
                            </p>
                        </template>
                    </Card>

                </div>

                <div v-else class="empty-state">
                    <i class="pi pi-ticket"></i>
                    <h3>No tickets found</h3>
                    <p>Tickets created for this project will appear here.</p>
                </div>

            </template>

        </main>
        <Dialog
            v-model:visible="showCreateDialog"
            modal
            header="Create New Ticket"
            :style="{ width: '500px' }"
        >
            <form @submit.prevent="createTicket">

                <div class="form-group">
                    <label>Ticket Title</label>
                    <InputText
                        v-model="ticketForm.title"
                        class="full-width"
                        required
                    />
                </div>

                <div class="form-group">
                    <label>Description</label>
                    <Textarea
                        v-model="ticketForm.description"
                        rows="3"
                        class="full-width"
                    />
                </div>

                <div class="form-group">
                    <label>Ticket Type</label>

                    <select
                        v-model="ticketForm.type"
                        class="form-input"
                    >
                        <option value="bug">Bug</option>
                        <option value="feature">Feature</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Status</label>

                    <select
                        v-model="ticketForm.status"
                        class="form-input"
                    >
                        <option
                            v-for="status in availableStatuses"
                            :key="status"
                            :value="status"
                        >
                            {{ status }}
                        </option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Deadline</label>

                    <input
                        v-model="ticketForm.deadline"
                        type="date"
                        class="form-input"
                    />
                </div>

                <div class="form-group">
                    <label>Assign Developer</label>

                    <select
                        v-model="ticketForm.assigned_to"
                        class="form-input"
                        required
                    >
                        <option value="" disabled>Select Developer</option>

                        <option
                            v-for="developer in developers"
                            :key="developer.id"
                            :value="developer.id"
                        >
                            {{ developer.name }}
                        </option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Screenshot (Optional)</label>

                    <input
                        type="file"
                        accept=".png,.gif,image/png,image/gif"
                        @change="handleScreenshot"
                    />
                </div>

                <p v-if="ticketError" class="error-message">
                    {{ ticketError }}
                </p>

                <div class="dialog-actions">
                    <Button
                        label="Cancel"
                        severity="secondary"
                        type="button"
                        @click="showCreateDialog = false"
                    />

                    <Button
                        label="Create Ticket"
                        icon="pi pi-check"
                        type="submit"
                        :loading="creatingTicket"
                    />
                </div>

            </form>
        </Dialog>    
    </div>
</template>
<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'

import api from '../services/api'

const route = useRoute()
const router = useRouter()

const ticket = ref(null)
const projectName = ref('')
const members = ref([])

const loading = ref(false)
const saving = ref(false)
const editing = ref(false)
const error = ref('')
const screenshot = ref(null)

const user = JSON.parse(localStorage.getItem('user') || 'null')

const isManager = user?.user_type === 'manager'
const isDeveloper = user?.user_type === 'dev'
const isQA = user?.user_type === 'qa'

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
    return members.value.filter(member => member.user_type === 'dev')
})

const qaMembers = computed(() => {
    return members.value.filter(member => member.user_type === 'qa')
})

const availableStatuses = computed(() => {
    return editForm.type === 'bug'
        ? ['new', 'started', 'resolved']
        : ['new', 'started', 'completed']
})

const editForm = reactive({
    title: '',
    description: '',
    type: 'bug',
    status: 'new',
    deadline: '',
    assigned_to: '',
    assigned_qa: ''
})

watch(() => editForm.type, () => {
    editForm.status = 'new'
})

const fetchTicket = async () => {
    try {
        loading.value = true
        error.value = ''

        const projectId = route.params.projectId
        const ticketId = route.params.ticketId

        const [ticketResponse, projectsResponse, membersResponse] =
            await Promise.all([
                api.get(`/projects/${projectId}/tickets/${ticketId}`),
                api.get('/projects'),
                api.get(`/projects/${projectId}/members`)
            ])

        ticket.value = ticketResponse.data

        const project = projectsResponse.data.find(
            item => Number(item.id) === Number(projectId)
        )

        projectName.value = project?.name || 'Project'

        members.value = membersResponse.data

    } catch (err) {
        error.value = err.response?.data?.message ||
            'Unable to load ticket'
    } finally {
        loading.value = false
    }
}

const startEditing = () => {
    editForm.title = ticket.value.title
    editForm.description = ticket.value.description || ''
    editForm.type = ticket.value.type
    editForm.status = ticket.value.status

    editForm.deadline = ticket.value.deadline
        ? ticket.value.deadline.split('T')[0]
        : ''

    editForm.assigned_to = ticket.value.assigned_to || ''
    editForm.assigned_qa = ticket.value.assigned_qa || ''

    screenshot.value = null
    error.value = ''
    editing.value = true
}

const handleScreenshot = (event) => {
    screenshot.value = event.target.files[0] || null
}

const updateTicket = async () => {
    try {
        saving.value = true
        error.value = ''

        const formData = new FormData()

        formData.append('title', editForm.title)
        formData.append('description', editForm.description)
        formData.append('type', editForm.type)
        formData.append('status', editForm.status)

        if (editForm.deadline) {
            formData.append('deadline', editForm.deadline)
        }

        if (isManager) {
            formData.append('assigned_to', editForm.assigned_to)
            formData.append('assigned_qa', editForm.assigned_qa)
        }

        if (screenshot.value) {
            formData.append('screenshot', screenshot.value)
        }

        const response = await api.patch(
            `/projects/${route.params.projectId}/tickets/${route.params.ticketId}`,
            formData
        )

        ticket.value = response.data.ticket
        editing.value = false

    } catch (err) {
        error.value = err.response?.data?.message ||
            'Unable to update ticket'
    } finally {
        saving.value = false
    }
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
                <h2>Bug Tracker</h2>
                <p>Ticket workspace</p>
            </div>

            <Button
                label="Back to Project"
                icon="pi pi-arrow-left"
                severity="secondary"
                @click="goBack"
            />
        </header>

        <main class="dashboard-content">

            <p v-if="error" class="error-message">
                {{ error }}
            </p>

            <p v-if="loading">Loading ticket...</p>

            <template v-else-if="ticket">

                <div class="projects-heading">
                    <div>
                        <p>{{ projectName }}</p>
                        <h1>{{ ticket.title }}</h1>
                    </div>

                    <Button
                        v-if="canEdit && !editing"
                        label="Edit Ticket"
                        icon="pi pi-pencil"
                        @click="startEditing"
                    />
                </div>

                <Card v-if="!editing" class="ticket-details-card">

                    <template #content>

                        <div class="ticket-info">
                            <Tag :value="ticket.type" severity="info" />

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

                        <h3>Description</h3>
                        <p>{{ ticket.description || 'No description provided.' }}</p>

                        <div class="details-section">

                            <div>
                                <strong>Developer</strong>
                                <p>
                                    {{
                                        members.find(
                                            member => Number(member.id) ===
                                                Number(ticket.assigned_to)
                                        )?.name || 'Not assigned'
                                    }}
                                </p>
                            </div>

                            <div>
                                <strong>Assigned QA</strong>
                                <p>
                                    {{
                                        members.find(
                                            member => Number(member.id) ===
                                                Number(ticket.assigned_qa)
                                        )?.name || 'Not assigned'
                                    }}
                                </p>
                            </div>

                            <div>
                                <strong>Deadline</strong>
                                <p>
                                    {{
                                        ticket.deadline
                                            ? new Date(ticket.deadline).toLocaleDateString()
                                            : 'Not set'
                                    }}
                                </p>
                            </div>

                            <div>
                                <strong>Created</strong>
                                <p>
                                    {{ new Date(ticket.createdAt).toLocaleDateString() }}
                                </p>
                            </div>

                        </div>

                        <div v-if="ticket.screenshot" class="screenshot-section">
                            <h3>Screenshot</h3>

                            <img
                                :src="`http://localhost:3000${ticket.screenshot}`"
                                alt="Ticket screenshot"
                                class="ticket-screenshot"
                            />
                        </div>

                    </template>
                </Card>

                <Card v-else class="ticket-details-card">

                    <template #title>
                        Edit Ticket
                    </template>

                    <template #content>

                        <form @submit.prevent="updateTicket">

                            <div class="form-group">
                                <label>Title</label>

                                <InputText
                                    v-model="editForm.title"
                                    class="full-width"
                                    required
                                />
                            </div>

                            <div class="form-group">
                                <label>Description</label>

                                <Textarea
                                    v-model="editForm.description"
                                    rows="4"
                                    class="full-width"
                                />
                            </div>

                            <div class="form-group">
                                <label>Type</label>

                                <select
                                    v-model="editForm.type"
                                    class="form-input"
                                >
                                    <option value="bug">Bug</option>
                                    <option value="feature">Feature</option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label>Status</label>

                                <select
                                    v-model="editForm.status"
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
                                    v-model="editForm.deadline"
                                    type="date"
                                    class="form-input"
                                />
                            </div>

                            <template v-if="isManager">

                                <div class="form-group">
                                    <label>Developer</label>

                                    <select
                                        v-model="editForm.assigned_to"
                                        class="form-input"
                                        required
                                    >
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
                                    <label>QA</label>

                                    <select
                                        v-model="editForm.assigned_qa"
                                        class="form-input"
                                    >
                                        <option value="">Not assigned</option>

                                        <option
                                            v-for="qa in qaMembers"
                                            :key="qa.id"
                                            :value="qa.id"
                                        >
                                            {{ qa.name }}
                                        </option>
                                    </select>
                                </div>

                            </template>

                            <div class="form-group">
                                <label>Replace Screenshot (Optional)</label>

                                <input
                                    type="file"
                                    accept=".png,.gif,image/png,image/gif"
                                    @change="handleScreenshot"
                                />
                            </div>

                            <div class="dialog-actions">

                                <Button
                                    label="Cancel"
                                    severity="secondary"
                                    type="button"
                                    @click="editing = false"
                                />

                                <Button
                                    label="Save Changes"
                                    icon="pi pi-check"
                                    type="submit"
                                    :loading="saving"
                                />

                            </div>

                        </form>

                    </template>
                </Card>

            </template>

        </main>
    </div>
</template>
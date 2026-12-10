<script setup>
import Card from 'primevue/card'

defineProps({
    ticket: {
        type: Object,
        required: true
    },
    developerName: {
        type: String,
        required: true
    },
    qaName: {
        type: String,
        required: true
    },
    deadline: {
        type: String,
        required: true
    },
    createdDate: {
        type: String,
        required: true
    }
})

const screenshotUrl = (path) => {
    return `http://localhost:3000${path}`
}
</script>

<template>
    <div class="ticket-layout">

        <div class="ticket-main">

            <!-- Description -->
            <Card class="ticket-details-card">
                <template #content>
                    <div class="section-heading">
                        <div class="section-icon">
                            <i class="pi pi-align-left"></i>
                        </div>

                        <div>
                            <h3>Description</h3>
                            <p>Details about this ticket</p>
                        </div>
                    </div>

                    <p class="ticket-description">
                        {{ ticket.description || 'No description provided.' }}
                    </p>
                </template>
            </Card>

            <!-- Screenshot -->
            <Card
                v-if="ticket.screenshot"
                class="ticket-details-card screenshot-card"
            >
                <template #content>
                    <div class="section-heading">
                        <div class="section-icon">
                            <i class="pi pi-image"></i>
                        </div>

                        <div>
                            <h3>Screenshot</h3>
                            <p>Attached ticket image</p>
                        </div>
                    </div>

                    <a
                        :href="screenshotUrl(ticket.screenshot)"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <img
                            :src="screenshotUrl(ticket.screenshot)"
                            alt="Ticket screenshot"
                            class="ticket-screenshot"
                        />
                    </a>
                </template>
            </Card>

        </div>

        <!-- Ticket Information -->
        <aside class="ticket-sidebar">

            <Card class="ticket-details-card">
                <template #content>

                    <div class="section-heading">
                        <div class="section-icon">
                            <i class="pi pi-info-circle"></i>
                        </div>

                        <div>
                            <h3>Ticket Information</h3>
                            <p>Assignment and timeline</p>
                        </div>
                    </div>

                    <div class="ticket-meta">

                        <div class="meta-item">
                            <span>Developer</span>
                            <strong>
                                <i class="pi pi-user"></i>
                                {{ developerName }}
                            </strong>
                        </div>

                        <div class="meta-item">
                            <span>Assigned QA</span>
                            <strong>
                                <i class="pi pi-verified"></i>
                                {{ qaName }}
                            </strong>
                        </div>

                        <div class="meta-item">
                            <span>Deadline</span>
                            <strong>
                                <i class="pi pi-calendar"></i>
                                {{ deadline }}
                            </strong>
                        </div>

                        <div class="meta-item">
                            <span>Created</span>
                            <strong>
                                <i class="pi pi-clock"></i>
                                {{ createdDate }}
                            </strong>
                        </div>

                    </div>

                </template>
            </Card>

        </aside>

    </div>
</template>

<style scoped>
.ticket-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 330px;
    align-items: start;
    gap: 24px;
}

.ticket-main,
.ticket-sidebar {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.ticket-details-card {
    border: 1px solid #e8edf2;
    border-radius: 12px;
    background: #ffffff;
    box-shadow: 0 3px 12px rgba(20, 40, 60, 0.04);
}

.ticket-details-card :deep(.p-card-body) {
    padding: 24px;
}

.ticket-details-card :deep(.p-card-content) {
    padding: 0;
}

.section-heading {
    display: flex;
    align-items: center;
    gap: 13px;
    margin-bottom: 22px;
}

.section-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    border-radius: 10px;
    background: #eaf4ff;
    color: #0787ed;
    font-size: 18px;
}

.section-heading h3 {
    margin: 0;
    color: #20252b;
    font-size: 17px;
    font-weight: 650;
}

.section-heading p {
    margin: 5px 0 0;
    color: #89929e;
    font-size: 13px;
}

.ticket-description {
    margin: 0;
    color: #626d79;
    font-size: 15px;
    line-height: 1.8;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.ticket-screenshot {
    display: block;
    max-width: 100%;
    max-height: 450px;
    object-fit: contain;
    border: 1px solid #e8edf2;
    border-radius: 9px;
    background: #f8fafc;
}

.ticket-meta {
    display: flex;
    flex-direction: column;
}

.meta-item {
    display: flex;
    flex-direction: column;
    gap: 9px;
    padding: 17px 0;
    border-bottom: 1px solid #edf0f4;
}

.meta-item:first-child {
    padding-top: 0;
}

.meta-item:last-child {
    padding-bottom: 0;
    border-bottom: none;
}

.meta-item span {
    color: #89929e;
    font-size: 13px;
}

.meta-item strong {
    display: flex;
    align-items: center;
    gap: 9px;
    color: #303943;
    font-size: 14px;
    font-weight: 550;
    overflow-wrap: anywhere;
}

.meta-item strong i {
    color: #0787ed;
    font-size: 15px;
}

@media (max-width: 900px) {
    .ticket-layout {
        grid-template-columns: 1fr;
    }

    .ticket-sidebar {
        order: -1;
    }
}

@media (max-width: 600px) {
    .ticket-details-card :deep(.p-card-body) {
        padding: 18px;
    }
}
</style>

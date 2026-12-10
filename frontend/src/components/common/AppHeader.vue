<script setup>
import Button from 'primevue/button'

defineProps({
    user: {
        type: Object,
        default: null
    }
})

const emit = defineEmits(['logout'])
</script>

<template>
    <header class="dashboard-header">
        <div class="header-inner">

            <RouterLink to="/dashboard" class="brand-link">
                <div class="brand-icon">
                    <i class="pi pi-bug"></i>
                </div>

                <span class="brand-name">
                    Manage<span>Bug</span>
                </span>
            </RouterLink>

            <nav class="main-navigation">
                <RouterLink to="/dashboard" class="nav-link active">
                    <i class="pi pi-clone"></i>
                    Projects
                </RouterLink>
            </nav>

            <div class="header-actions">
                <div class="user-info">
                    <div class="user-avatar">
                        {{ user?.name?.charAt(0)?.toUpperCase() || 'U' }}
                    </div>

                    <span>{{ user?.name || 'User' }}</span>
                </div>

                <Button
                    icon="pi pi-sign-out"
                    severity="secondary"
                    text
                    rounded
                    aria-label="Logout"
                    @click="emit('logout')"
                />
            </div>

        </div>
    </header>
</template>

<style scoped>
.dashboard-header {
    width: 100%;
    border-bottom: 1px solid #eeeeee;
    background: #ffffff;
}

.header-inner {
    width: 100%;
    max-width: none;
    height: 86px;
    padding: 0 65px;
    margin: 0;
    box-sizing: border-box;

    display: flex;
    align-items: center;
    justify-content: space-between;
}

.brand-link {
    display: flex;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    color: #171717;
}

.brand-icon {
    width: 29px;
    height: 29px;
    border-radius: 50%;
    background: #0785ed;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 17px;
}

.brand-name {
    font-size: 19px;
    font-weight: 700;
}

.brand-name span {
    font-weight: 400;
}

.main-navigation {
    display: flex;
    align-items: center;
    gap: 32px;
    margin-left: auto;
    margin-right: 35px;
}

.nav-link {
    display: flex;
    align-items: center;
    gap: 9px;
    text-decoration: none;
    color: #777777;
    font-size: 13px;
    font-weight: 500;
}

.nav-link.active {
    color: #252b45;
}

.nav-link.active i {
    color: #0785ed;
    font-size: 17px;
}

.header-actions {
    display: flex;
    align-items: center;
    gap: 15px;
}

.user-info {
    display: flex;
    align-items: center;
    gap: 10px;
    background: #f7f7f8;
    padding: 8px 13px;
    border-radius: 7px;
    font-size: 13px;
    color: #222222;
}

.user-avatar {
    width: 35px;
    height: 35px;
    border-radius: 50%;
    background: #122b38;
    color: white;
    display: flex;
    justify-content: center;
    align-items: center;
    font-weight: 600;
}
</style>
<script setup>
import Button from 'primevue/button'
import { useRouter } from 'vue-router'
import api, { uploadUrl } from '../../services/api'

defineProps({
    user: {
        type: Object,
        default: null
    },
    showBugs: Boolean
})

const router = useRouter()

const logout = async () => {
    try {
        await api.post('/auth/logout')
    } catch (err) {
        console.error('Logout failed:', err)
    } finally {
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        router.push('/login')
    }
}
</script>

<template>
    <header class="dashboard-header">
        <div class="header-inner">

            <RouterLink to="/dashboard" class="brand-link">
                <div class="brand-icon">
                    <i class="pi pi-check-circle"></i>
                </div>

                <span class="brand-name">
                    Manage<span>Bug</span>
                </span>
            </RouterLink>

            <nav class="main-navigation">
                <RouterLink to="/dashboard" class="nav-link" active-class="active">
                    <i class="pi pi-clone"></i>
                    Projects
                </RouterLink>
                <span v-if="showBugs" class="nav-link active">
                    <i class="pi pi-list"></i>
                    Bugs
                </span>
            </nav>

            <div class="header-actions">
                <RouterLink to="/profile" class="user-info" aria-label="Customize profile">
                    <img v-if="user?.image" :src="uploadUrl(user.image)" alt="" class="user-avatar" />
                    <div v-else class="user-avatar">
                        {{ user?.name?.charAt(0)?.toUpperCase() || 'U' }}
                    </div>

                    <span>{{ user?.name || 'User' }}</span>
                </RouterLink>

                <Button
                    icon="pi pi-sign-out"
                    severity="secondary"
                    text
                    rounded
                    aria-label="Logout"
                    @click="logout"
                />
            </div>

        </div>
    </header>
</template>

<style scoped>
.dashboard-header {
    padding: 15px 5%;
    border-bottom: 1px solid #eeeeee;
    background: #ffffff;
}

.header-inner {
    width: 100%;
    height: 86px;
    padding: 0 65px;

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
    cursor: pointer;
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
    text-decoration: none;
}

.user-avatar {
    width: 35px;
    height: 35px;
    object-fit: cover;
    border-radius: 50%;
    background: #122b38;
    color: white;
    display: flex;
    justify-content: center;
    align-items: center;
    font-weight: 600;
}
@media (max-width: 650px) {
    .header-inner {
        padding: 0;
    }

    .main-navigation {
        display: none;
    }

    .header-actions {
        min-width: 0;
        gap: 4px;
    }

    .user-info {
        min-width: 0;
    }

    .user-info span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .user-avatar {
        flex-shrink: 0;
    }
}
</style>
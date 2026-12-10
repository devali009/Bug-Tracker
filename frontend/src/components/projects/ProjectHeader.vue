<script setup>
defineProps({
    user: {
        type: Object,
        default: null
    }
})
</script>

<template>
    <header class="project-header">

        <div class="header-left">

            <RouterLink to="/dashboard" class="brand-link">
                <span class="brand-icon">
                    <i class="pi pi-check-circle"></i>
                </span>

                <span class="brand-name">
                    Manage<span>Bug</span>
                </span>
            </RouterLink>

            <nav class="header-navigation">
                <RouterLink to="/dashboard" class="nav-link">
                    <i class="pi pi-box"></i>
                    Projects
                </RouterLink>

                <span class="nav-link active">
                    <i class="pi pi-list"></i>
                    Bugs
                </span>
            </nav>

        </div>

        <div class="header-right">

            <div class="user-profile">
                <div class="user-avatar">
                    {{ user?.name?.charAt(0)?.toUpperCase() || 'U' }}
                </div>

                <span>
                    {{ user?.name || 'User' }}
                </span>
            </div>

        </div>

    </header>
</template>

<style scoped>
.project-header {
    max-width: 1100px;
    height: 90px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #eeeeee;
}

.header-left,
.header-navigation,
.header-right {
    display: flex;
    align-items: center;
}

.header-left {
    gap: 75px;
}

.brand-link {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #111111;
    text-decoration: none;
}

.brand-icon {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: #0785ed;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 19px;
}

.brand-name {
    font-size: 19px;
    font-weight: 700;
}

.brand-name span {
    font-weight: 400;
}

.header-navigation {
    gap: 35px;
}

.nav-link {
    display: flex;
    align-items: center;
    gap: 9px;
    color: #777b82;
    font-size: 13px;
    text-decoration: none;
}

.nav-link i {
    font-size: 15px;
}

.nav-link.active {
    color: #202b4a;
}

.nav-link.active i {
    color: #0785ed;
}

.user-profile {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 14px;
    background: #f7f7f9;
    border-radius: 8px;
    color: #343b55;
    font-size: 14px;
}

.user-avatar {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #142d39;
    color: white;
    font-weight: 600;
}
</style>

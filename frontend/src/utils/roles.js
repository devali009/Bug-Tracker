const roleLabels = {
    manager: 'Manager',
    dev: 'Developer',
    qa: 'QA'
}

export const getRoleLabel = (role) => roleLabels[role] || role

// constants/enums.js
const ROLES = Object.freeze({
SUPER_ADMIN: 'super_admin',
ADMIN: 'admin',
USER: 'user'
});


const STATUS = Object.freeze({
ACTIVE: 'active',
INACTIVE: 'inactive',
SUSPENDED: 'suspended'
});


module.exports = { ROLES, STATUS };
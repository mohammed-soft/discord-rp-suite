const { PermissionFlagsBits } = require('discord.js');
const { ALL_STAFF_ROLES } = require('../config/constants');

/**
 * التحقق مما إذا كان العضو لديه صلاحية معينة
 */
function hasPermission(member, permission) {
    return member.permissions.has(permission);
}

/**
 * التحقق مما إذا كان العضو لديه صلاحيات إدارية
 */
function isAdmin(member) {
    return member.permissions.has(PermissionFlagsBits.Administrator);
}

/**
 * التحقق مما إذا كان العضو لديه صلاحيات تعديل الأعضاء
 */
function canModerate(member) {
    return member.permissions.has(PermissionFlagsBits.ModerateMembers);
}

/**
 * التحقق مما إذا كان العضو يمكنه إدارة السيرفر
 */
function canManageGuild(member) {
    return member.permissions.has(PermissionFlagsBits.ManageGuild);
}

/**
 * التحقق مما إذا كان العضو لديه رتبة محددة
 */
function hasRole(member, roleId) {
    return member.roles.cache.has(roleId);
}

/**
 * التحقق مما إذا كان العضو لديه أي من الرتب المحددة
 */
function hasAnyRole(member, roleIds) {
    return member.roles.cache.some(role => roleIds.includes(role.id));
}

/**
 * التحقق مما إذا كان العضو لديه جميع الرتب المحددة
 */
function hasAllRoles(member, roleIds) {
    return roleIds.every(roleId => member.roles.cache.has(roleId));
}

/**
 * التحقق مما إذا كان العضو يمكنه تعديل عضو آخر
 */
function canModerateUser(moderator, target) {
    if (moderator.id === target.id) return false;
    if (isAdmin(moderator)) return true;
    return moderator.roles.highest.position > target.roles.highest.position;
}

/**
 * الحصول على صلاحيات العضو كنص
 */
function getPermissionsText(member) {
    const permissions = [];
    if (isAdmin(member)) permissions.push('Administrator');
    if (canModerate(member)) permissions.push('Moderate Members');
    if (canManageGuild(member)) permissions.push('Manage Guild');
    if (member.permissions.has(PermissionFlagsBits.BanMembers)) permissions.push('Ban Members');
    if (member.permissions.has(PermissionFlagsBits.KickMembers)) permissions.push('Kick Members');
    if (member.permissions.has(PermissionFlagsBits.ManageRoles)) permissions.push('Manage Roles');
    if (member.permissions.has(PermissionFlagsBits.ManageChannels)) permissions.push('Manage Channels');
    
    return permissions.length > 0 ? permissions.join(', ') : 'None';
}

function isAuthorizedStaff(memberOrInteraction) {
    const member = memberOrInteraction.member || memberOrInteraction;
    if (!member) return false;
    if (member.permissions?.has(PermissionFlagsBits.Administrator)) return true;
    return member.roles.cache.some(role => ALL_STAFF_ROLES.includes(role.id));
}

module.exports = {
    hasPermission,
    isAdmin,
    canModerate,
    canManageGuild,
    hasRole,
    hasAnyRole,
    hasAllRoles,
    canModerateUser,
    getPermissionsText,
    isAuthorizedStaff
};
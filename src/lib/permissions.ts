import { Role } from '../types'

// Permission identifiers mirror the backend catalogue
// (backend/lib/rbac.js PERMISSIONS) exactly. The backend is the
// source of truth; these constants exist only so screens can
// reference the same string ids.
export const PERM = {
    usersRead: 'users.read',
    usersManageRoles: 'users.manage_roles',
    businessRead: 'business.read',
    businessManage: 'business.manage',
    teamRead: 'team.read',
    teamInvite: 'team.invite',
    teamUpdate: 'team.update',
    teamRemove: 'team.remove',
    teamManageRoles: 'team.manage_roles',
    socialRead: 'social_accounts.read',
    socialConnect: 'social_accounts.connect',
    socialDisconnect: 'social_accounts.disconnect',
    socialManage: 'social_accounts.manage',
    contentRead: 'content.read',
    contentCreate: 'content.create',
    contentUpdate: 'content.update',
    contentDelete: 'content.delete',
    contentApprove: 'content.approve',
    contentReject: 'content.reject',
    contentSchedule: 'content.schedule',
    contentPublish: 'content.publish',
    analyticsRead: 'analytics.read',
    analyticsExport: 'analytics.export',
    settingsRead: 'settings.read',
    settingsUpdate: 'settings.update',
    automationRead: 'automation.read',
    automationCreate: 'automation.create',
    platformManage: 'platform.manage',
} as const

export type PermissionId = (typeof PERM)[keyof typeof PERM]

// Fallback bundles, used only when a session was created before the
// backend started returning permissions (stale local user record).
// A live session always gets its list from the backend.
// Only SUPER_ADMIN and ADMIN are active roles — all six-role fallbacks removed.
export const ROLE_FALLBACK: Record<Role, PermissionId[]> = {
    SUPER_ADMIN: [
        PERM.usersRead, PERM.usersManageRoles,
        PERM.businessRead, PERM.businessManage,
        PERM.teamRead, PERM.teamInvite, PERM.teamUpdate, PERM.teamRemove, PERM.teamManageRoles,
        PERM.socialRead, PERM.socialConnect, PERM.socialDisconnect, PERM.socialManage,
        PERM.contentRead, PERM.contentCreate, PERM.contentUpdate, PERM.contentDelete, PERM.contentApprove,
        PERM.contentReject, PERM.contentSchedule, PERM.contentPublish,
        PERM.analyticsRead, PERM.analyticsExport,
        PERM.settingsRead, PERM.settingsUpdate,
        PERM.automationRead, PERM.automationCreate,
        PERM.platformManage,
    ],
    ADMIN: [
        PERM.businessRead, PERM.businessManage,
        PERM.teamRead, PERM.teamInvite, PERM.teamUpdate, PERM.teamRemove,
        PERM.socialRead, PERM.socialConnect, PERM.socialDisconnect,
        PERM.contentRead, PERM.contentCreate, PERM.contentUpdate, PERM.contentDelete, PERM.contentApprove,
        PERM.contentReject, PERM.contentSchedule, PERM.contentPublish,
        PERM.analyticsRead, PERM.analyticsExport,
        PERM.settingsRead, PERM.settingsUpdate,
        PERM.automationRead, PERM.automationCreate,
    ],
    // Retained only for legacy safety on stale records — BUSINESS_OWNER and
    // below are not active roles and must never be assigned to new users.
    BUSINESS_OWNER: [],
    MANAGER: [],
    CONTENT_CREATOR: [],
    VIEWER: [],
} as Record<Role, PermissionId[]>

// Used when a session predates the backend returning permissions.
export function fallbackPermissions(role: Role | undefined): PermissionId[] {
    if (!role) return []
    return ROLE_FALLBACK[role] ?? []
}

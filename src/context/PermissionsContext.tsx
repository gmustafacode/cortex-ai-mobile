import { PropsWithChildren, createContext, useContext, useMemo } from 'react'
import { useAuth } from './AuthContext'
import { PERM, fallbackPermissions } from '../lib/permissions'
import { Role } from '../types'

type PermissionId = string

type PermissionsContextValue = {
    /** Effective permissions. Live sessions read these straight from the
     *  backend (the source of truth). The fallback bundle is only used for a
     *  stale local record that predates backend permission support. */
    permissions: PermissionId[]
    role: Role | undefined
    /** can('content.create') — true when the user holds the permission. */
    can: (...ids: PermissionId[]) => boolean
    hasRole: (...roles: Role[]) => boolean
}

const PermissionsContext = createContext<PermissionsContextValue | null>(null)

export function PermissionsProvider({ children }: PropsWithChildren) {
    const { user } = useAuth()

    const value = useMemo<PermissionsContextValue>(() => {
        // Backend-provided list wins. A missing list (legacy session) falls
        // back to the role bundle so the UI stays coherent; the backend still
        // enforces everything server-side.
        const permissions: PermissionId[] = user?.permissions?.length
            ? (user.permissions as PermissionId[])
            : fallbackPermissions(user?.role)

        const can = (...ids: PermissionId[]) => ids.some((id) => permissions.includes(id))
        const hasRole = (...roles: Role[]) => (user?.role ? roles.includes(user.role) : false)

        return { permissions, role: user?.role, can, hasRole }
    }, [user?.permissions, user?.role])

    return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>
}

export function usePermissions() {
    const context = useContext(PermissionsContext)
    if (!context) throw new Error('usePermissions must be used inside PermissionsProvider')
    return context
}

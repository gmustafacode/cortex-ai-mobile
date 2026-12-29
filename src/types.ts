import { NavigatorScreenParams } from '@react-navigation/native'

export type Role = 'SUPER_ADMIN' | 'ADMIN'

export type Workspace = {
    owner?: string
    name?: string
}

export type User = {
    id: string;
    name: string;
    email: string;
    image?: string;
    providers?: Array<{ provider: 'email' | 'google' | 'github'; providerId: string }>
    role?: Role
    permissions?: string[]
    status?: 'active' | 'suspended'
    workspace?: Workspace
}

export type AuthProvider = 'email' | 'google' | 'github';

export type RootStackParamList = {
    Login: undefined
    Register: undefined
    App: undefined
    MainTabs: NavigatorScreenParams<AppTabParamList> | undefined
    Analytics: undefined
    Calendar: undefined
    Queue: undefined
    Settings: undefined
    Connect: undefined
    Automation: undefined
    Team: undefined
    SuperAdminDashboard: undefined
    SuperAdminPlatforms: undefined
    SuperAdminUsers: undefined
    SuperAdminOverview: undefined
}

export type AppTabParamList = {
    Dashboard: undefined
    Composer: undefined
    Connect: { reconnectLinkedIn?: boolean } | undefined
    Settings: undefined
}

export const ROLE_LABELS: Record<Role, string> = {
    SUPER_ADMIN: 'Super Admin',
    ADMIN: 'Admin',
}

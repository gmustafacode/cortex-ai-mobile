import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Screen } from '../components/Screen'
import api from '../lib/api'
import { colors, styles } from '../theme'
import { useAuth } from '../context/AuthContext'
import { usePermissions } from '../context/PermissionsContext'
import { PERM } from '../lib/permissions'
import { Role, ROLE_LABELS } from '../types'

type Member = {
    id: string
    name: string
    email?: string | null
    image?: string | null
    role?: Role
    status?: string
    isOwner?: boolean
}

export default function TeamScreen() {
    const { user } = useAuth()
    const { can, hasRole } = usePermissions()
    const [workspaceOwner, setWorkspaceOwner] = useState<string | null>(null)
    const [members, setMembers] = useState<Member[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [savingId, setSavingId] = useState<string | null>(null)
    const [showInvite, setShowInvite] = useState(false)
    const [inviteEmail, setInviteEmail] = useState('')
    const [inviteRole, setInviteRole] = useState<Role>('ADMIN')

    const inviteOptions: { role: Role; label: string }[] = [
        { role: 'ADMIN', label: 'Workspace Admin' },
    ]

    async function load() {
        setLoading(true)
        try {
            const { data } = await api.get('/team/members')
            setWorkspaceOwner(data.workspaceOwner ?? null)
            setMembers(data.members ?? [])
        } catch {
            Alert.alert('Could not load team', 'Please try again.')
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }

    useEffect(() => { load() }, [])
    const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false) }

    const isOwner = user?.id === workspaceOwner || user?.id === 'self'
    const isPlatform = hasRole('SUPER_ADMIN', 'ADMIN')

    async function updateRole(memberId: string, nextRole: Role) {
        if (memberId === user?.id && nextRole !== user?.role) {
            return Alert.alert('Not allowed', 'You cannot change your own role.')
        }
        setSavingId(memberId)
        try {
            const { data } = await api.patch(`/team/members/${memberId}/role`, { role: nextRole })
            if (data.member) {
                setMembers(members.map((m) => m.id === memberId ? { ...m, role: data.member.role } : m))
                Alert.alert('Role updated', data.member.role)
            }
        } catch (error: any) {
            Alert.alert('Could not update role', error.response?.data?.message || 'Please try again.')
        } finally {
            setSavingId(null)
        }
    }

    async function removeMember(memberId: string) {
        setSavingId(memberId)
        try {
            await api.delete(`/team/members/${memberId}`)
            setMembers(members.filter((m) => m.id !== memberId))
        } catch (error: any) {
            Alert.alert('Could not remove member', error.response?.data?.message || 'Please try again.')
        } finally {
            setSavingId(null)
        }
    }

    async function invite() {
        setSavingId('invite')
        try {
            await api.post('/team/invite', { email: inviteEmail, role: inviteRole })
            setShowInvite(false)
            setInviteEmail('')
            await load()
            Alert.alert('Invitation created', `Role: ${ROLE_LABELS[inviteRole]}`)
        } catch (error: any) {
            Alert.alert('Invitation failed', error.response?.data?.message || 'Please try again.')
        } finally {
            setSavingId(null)
        }
    }

    const currentUser = members.find((m) => m.id === user?.id)
    return (
        <Screen title="Team" subtitle="Manage your workspace members and their roles." refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}>
            {loading ? (
                <View style={localStyles.loader}><ActivityIndicator color={colors.primary} size="large" /></View>
            ) : (
                <>
                    <View style={localStyles.headerRow}>
                        <View style={localStyles.headerCol}>
                            <View style={localStyles.roleBadge}>{isOwner ? 'Owner' : currentUser?.role ? ROLE_LABELS[currentUser.role] : 'Member'}</View>
                            <Text style={styles.heading}>Workspace members</Text>
                            <Text style={[styles.muted, { marginTop: 4 }]}>{members.length} member{members.length === 1 ? '' : 's'}</Text>
                        </View>
                        {can(PERM.teamInvite) && (
                            <Pressable style={[localStyles.actionButton, { borderColor: colors.primary }]} onPress={() => setShowInvite(!showInvite)}>
                                <Ionicons name={showInvite ? 'close' : 'person-add-outline'} size={20} color={colors.primary} />
                                <Text style={[styles.buttonText, { color: colors.primary }]}>{showInvite ? 'Done' : 'Invite member'}</Text>
                            </Pressable>
                        )}
                    </View>

                    {showInvite ? (
                        <View style={styles.card}>
                            <Text style={styles.body}>Invite member</Text>
                            <TextInput placeholder="Email address" value={inviteEmail} onChangeText={setInviteEmail} style={styles.input} placeholderTextColor={colors.muted} />
                            <Text style={[styles.muted, { marginTop: 6 }]}>Role</Text>
                            <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                                {inviteOptions.map((opt) => (
                                    <Pressable key={opt.role} style={[localStyles.roleChip, inviteRole === opt.role && localStyles.roleChipSelected]} onPress={() => setInviteRole(opt.role)}>
                                        <Text style={[localStyles.roleChipText, inviteRole === opt.role && { color: '#fff' }]}>{ROLE_LABELS[opt.role]}</Text>
                                    </Pressable>
                                ))}
                            </View>
                            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                                <Pressable style={[styles.secondaryButton]} onPress={() => setShowInvite(false)}><Text style={styles.secondaryButtonText}>Cancel</Text></Pressable>
                                <Pressable style={[styles.button]} onPress={invite} disabled={savingId === 'invite' || !inviteEmail}>
                                    <Text style={styles.buttonText}>{savingId === 'invite' ? 'Inviting...' : 'Invite'}</Text>
                                </Pressable>
                            </View>
                        </View>
                    ) : null}

                    <View style={{ marginTop: 16 }}>
                        <Text style={[styles.heading, { marginBottom: 10 }]}>Members</Text>
                        {members.length === 0 ? (
                            <View style={styles.card}><Text style={styles.muted}>No team members yet. Invite your first member above.</Text></View>
                        ) : (
                            <ScrollView contentContainerStyle={{ paddingHorizontal: 0 }}>
                                {members.map((member) => (
                                    <View key={member.id} style={styles.card}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 12 }}>
                                            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="person-circle-outline" size={22} color={colors.primary} /></View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.body}>{member.name}</Text>
                                                <Text style={[styles.muted, { fontSize: 12 }]}>{member.email || ''}</Text>
                                            </View>
                                        </View>
                                        {member.isOwner ? (
                                            <View style={{ paddingBottom: 8 }}>
                                                <Text style={[styles.muted, { fontWeight: '700' }]}>Workspace owner — full access</Text>
                                            </View>
                                        ) : (
                                            <View style={{ paddingBottom: 12 }}>
                                                <Text style={[styles.muted, { fontWeight: '600', marginBottom: 6 }]}>Role</Text>
                                                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                                                    {inviteOptions.map((opt) => {
                                                        const selected = member.role === opt.role
                                                        const allowed = isPlatform || can(PERM.teamManageRoles)
                                                        return <Pressable key={opt.role} style={[localStyles.roleChip, selected && localStyles.roleChipSelected, !allowed && localStyles.roleChipDisabled]} onPress={() => allowed ? updateRole(member.id, opt.role) : null} disabled={!allowed}>
                                                            <Text style={[localStyles.roleChipText, selected && { color: '#fff' }, !allowed && { color: colors.muted }]}>{ROLE_LABELS[opt.role]}</Text>
                                                        </Pressable>
                                                    })}
                                                    {!isPlatform && !can(PERM.teamManageRoles) && <Text style={[styles.muted, { fontSize: 11 }]}>You cannot manage roles</Text>}
                                                </View>
                                                {can(PERM.teamRemove) && <View style={{ marginTop: 8 }}>
                                                    <Pressable
                                                        style={[styles.secondaryButton]}
                                                        onPress={() => Alert.alert(
                                                            'Remove member',
                                                            'Are you sure?',
                                                            [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => removeMember(member.id) }],
                                                        )}
                                                        disabled={savingId === member.id}
>
                                                        <Text style={[styles.secondaryButtonText, { color: colors.danger }]}>Remove member</Text>
                                                    </Pressable>
                                                </View>}
                                            </View>
                                        )}
                                    </View>
                                ))}
                            </ScrollView>
                        )}
                    </View>

                    <View style={{ paddingBottom: 20 }}>
                        <Text style={[styles.muted, { fontWeight: '700', marginBottom: 6 }]}>Platform roles available</Text>
                        {Object.entries(ROLE_LABELS).map(([role, label]) => (
                            <View key={role} style={{ paddingVertical: 4 }}>
                                <Text style={[styles.body, { fontWeight: '600' }]}>{label}</Text>
                                <Text style={[styles.muted, { fontSize: 12 }]}>{({ MANAGER: 'Can manage members and approve content.', CONTENT_CREATOR: 'Can create and edit content.', VIEWER: 'Read-only access to workspace data.', BUSINESS_OWNER: 'Full workspace access.', ADMIN: 'Platform administration.', SUPER_ADMIN: 'Full platform administration.' } as Record<string, string>)[role]}</Text>
                            </View>
                        ))}
                    </View>
                </>
            )}
        </Screen>
    )
}

const localStyles = StyleSheet.create({
    loader: { alignItems: 'center' as const, paddingVertical: 80 },
    headerRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' },
    headerCol: { flex: 1 },
    roleBadge: { backgroundColor: colors.primarySoft, color: colors.primary, fontSize: 10, fontWeight: '800' as const, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, textAlign: 'center' as const },
    actionButton: { borderWidth: 1, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 10, flexDirection: 'row' as const, alignItems: 'center', gap: 6 },
    roleChip: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 5 },
    roleChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    roleChipDisabled: { opacity: 0.45 },
    roleChipText: { color: colors.text, fontSize: 12, fontWeight: '600' as const },
})

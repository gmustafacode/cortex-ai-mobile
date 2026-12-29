import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import api from '../lib/api'
import { colors } from '../theme'
import { useAuth } from '../context/AuthContext'
import { useNavigation } from '@react-navigation/native'

type MyPlatform = {
  key: string
  label: string
  status: 'ACTIVE' | 'MAINTENANCE'
  maintenanceMessage?: string | null
  updatedAt?: string
}

type Overview = {
  totalUsers: number
  activeUsers: number
  suspendedUsers: number
  totalPlatforms: number
  activePlatforms: number
  maintenancePlatforms: number
}

export default function SuperAdminDashboardScreen() {
  const { user, logout } = useAuth()
  const navigation = useNavigation<any>()
  const [overview, setOverview] = useState<Overview | null>(null)
  const [platforms, setPlatforms] = useState<MyPlatform[]>([])
  const [loading, setLoading] = useState(true)

  async function loadAll() {
    try {
      const [platRes] = await Promise.all([api.get('/platform')])
      const list: MyPlatform[] = platRes.data?.platforms || []
      setPlatforms(list)
      setOverview({
        totalUsers: 0,
        activeUsers: 0,
        suspendedUsers: 0,
        totalPlatforms: list.length,
        activePlatforms: list.filter((p) => p.status === 'ACTIVE').length,
        maintenancePlatforms: list.filter((p) => p.status === 'MAINTENANCE').length,
      })
    } catch (e) {
      setLoading(false)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar barStyle="light-content" />
        <View style={{ padding: 20 }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text>Loading Super Admin Dashboard</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={{ padding: 20, backgroundColor: colors.surface }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>
          Super Admin Dashboard
        </Text>
      </View>

      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ padding: 20, backgroundColor: colors.surface }}>
          <Text>Super Admin Dashboard</Text>
          <Text>
            Overview: {overview?.totalPlatforms || 0} platforms
          </Text>
          <View style={{ marginTop: 20 }}>
            {platforms.map((p) => (
              <View
                key={p.key}
                style={{
                  padding: 10,
                  backgroundColor: '#fff',
                  marginBottom: 10,
                  borderRadius: 8,
                }}>
                <Text>{p.label}: {p.status}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Platform management section with functional cards */}
        <View style={{ marginTop: 30 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
            Platform Management
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 }}>
            {platforms.map((p) => (
              <View
                key={p.key}
                style={{
                  width: '48%',
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: p.status === 'ACTIVE' ? colors.success : colors.warning,
                }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{
                    width: 20, height: 20, borderRadius: 5,
                    backgroundColor: p.status === 'ACTIVE' ? colors.success : colors.warning,
                    alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>
                      {p.status === 'ACTIVE' ? '✓' : '!'}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: colors.text }}>{p.label}</Text>
                    <Text style={{ fontSize: 12, color: colors.muted }}>
                      Status: {p.status}
                    </Text>
                  </View>
                </View>
                <Pressable style={{ marginTop: 8, alignSelf: 'flex-end' }}
                  onPress={() => navigation.navigate('SuperAdminPlatforms')}
                >
                  <Text style={{ color: colors.primary, fontSize: 12 }}>
                    Manage
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        {/* Logout button at the bottom */}
        <View style={{ marginTop: 20, padding: 16, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border }}>
          <Pressable style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            onPress={logout}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Log out</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: 20, backgroundColor: '#fff' },
  text: { color: '#172033', fontSize: 18 },
  platformItem: { padding: 10, backgroundColor: '#fff', marginBottom: 10 },
})
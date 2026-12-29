import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { colors } from '../theme'

type PlatformStatus = {
  key: string
  label: string
  status: 'ACTIVE' | 'MAINTENANCE'
  maintenanceMessage?: string | null
}

export default function SuperAdminPlatformsScreen() {
  const { user, isLoading } = useAuth()
  const [platforms, setPlatforms] = useState<PlatformStatus[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const [loading, setLoading] = useState(true)

  async function loadPlatforms() {
    try {
      const response = await api.get('/admin/platforms')
      setPlatforms(response.data?.platforms || [])
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to load platforms')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (!isLoading) loadPlatforms()
  }, [isLoading])

  const doRefresh = async () => {
    setRefreshing(true)
    await loadPlatforms()
  }

  const handleStatusChange = async (platformKey: string, newStatus: 'ACTIVE' | 'MAINTENANCE') => {
    try {
      await api.patch(`/admin/platforms/${platformKey}/status`, {
        status: newStatus,
        maintenanceMessage: newStatus === 'MAINTENANCE' ? 'Frozen by Super Admin' : null,
      })
      setPlatforms((prev) =>
        prev.map((p) => (p.key === platformKey ? { ...p, status: newStatus } : p))
      )
    } catch (e: any) {
      Alert.alert('Update failed', e?.response?.data?.message || 'Failed to update platform status')
    }
  }

  if (isLoading || loading) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 16 }}>
          Platform Management
        </Text>
        <ActivityIndicator size="large" color={colors.primary} />
      </ScrollView>
    )
  }

  if (user?.role !== 'SUPER_ADMIN') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 20, justifyContent: 'center' }}>
        <Text style={{ color: colors.danger, textAlign: 'center', fontWeight: '600' }}>
          Only SUPER_ADMIN can manage platform freeze controls.
        </Text>
      </View>
    )
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={doRefresh} colors={[colors.primary]} />}
    >
      <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>
        Platform Management
      </Text>
      <Text style={{ marginBottom: 16, color: colors.muted, fontSize: 14 }}>
        Freeze or unfreeze any of the 7 Cortex AI platforms directly inside the publishing worker.
      </Text>

      {platforms.length === 0 ? (
        <View style={{ padding: 20, backgroundColor: colors.surface, borderRadius: 8 }}>
          <Text style={{ color: colors.muted }}>No platforms found</Text>
        </View>
      ) : (
        platforms.map((p) => (
          <View
            key={p.key}
            style={{
              backgroundColor: colors.surface,
              borderRadius: 8,
              padding: 16,
              borderWidth: 1,
              borderColor: p.status === 'ACTIVE' ? colors.success : colors.warning,
              marginBottom: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons
                name={p.status === 'ACTIVE' ? 'checkmark-circle' : 'alert-circle'}
                size={20}
                color={p.status === 'ACTIVE' ? colors.success : colors.warning}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: colors.text }}>{p.label}</Text>
                <Text style={{ fontSize: 12, color: colors.muted }}>Status: {p.status}</Text>
              </View>
            </View>

            <Pressable
              style={{ marginTop: 8, alignSelf: 'flex-end' }}
              onPress={() => handleStatusChange(p.key, p.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE')}
            >
              <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>
                {p.status === 'ACTIVE' ? 'Freeze (Maintenance)' : 'Unfreeze (Activate)'}
              </Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  )
}

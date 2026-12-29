import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import DashboardScreen from '../screens/DashboardScreen'
import SuperAdminDashboardScreen from '../screens/SuperAdminDashboardScreen'
import SuperAdminPlatformsScreen from '../screens/SuperAdminPlatformsScreen'
import ComposerParityScreen from '../screens/ComposerParityScreen'
import CalendarScreen from '../screens/CalendarScreen'
import AnalyticsScreen from '../screens/AnalyticsScreen'
import QueueScreen from '../screens/QueueScreen'
import SettingsScreen from '../screens/SettingsScreen'
import ConnectScreen from '../screens/ConnectScreen'
import AutomationScreen from '../screens/AutomationScreen'
import TeamScreen from '../screens/TeamScreen'
import { usePermissions } from '../context/PermissionsContext'
import { useAuth } from '../context/AuthContext'
import { PERM } from '../lib/permissions'
import { colors } from '../theme'
import { AppTabParamList } from '../types'
import MobileDrawer from './MobileDrawer'

const Tabs = createBottomTabNavigator<AppTabParamList>()
const Stack = createNativeStackNavigator()

export default function AppNavigator() {
    const { user } = useAuth()
    const navigation = useNavigation<any>()

    const isSuperAdmin = user?.role === 'SUPER_ADMIN'

    if (isSuperAdmin) {
        return (
            <Stack.Navigator>
                <Stack.Screen name="SuperAdminDashboard" component={SuperAdminDashboardScreen} options={{ headerShown: false }} />
                <Stack.Screen name="SuperAdminPlatforms" component={SuperAdminPlatformsScreen} options={{ title: 'Platform Management', headerShown: true }} />
                <Stack.Screen name="SuperAdminUsers" component={SuperAdminDashboardScreen} options={{ title: 'User Management', headerShown: true }} />
                <Stack.Screen name="SuperAdminOverview" component={SuperAdminDashboardScreen} options={{ title: 'Admin Overview', headerShown: true }} />
            </Stack.Navigator>
        )
    }

    return (
        <Stack.Navigator>
            <Stack.Screen name="MainTabs" component={DrawerTabs} options={{ headerShown: false }} />
            <Stack.Screen name="Analytics" component={AnalyticsScreen} />
            <Stack.Screen name="Calendar" component={CalendarScreen} />
            <Stack.Screen name="Queue" component={QueueScreen} options={{ title: 'Queue & history' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Connect" component={ConnectScreen} />
            <Stack.Screen name="Automation" component={AutomationScreen} />
            <Stack.Screen name="ComposerFull" component={ComposerParityScreen} options={{ title: 'Content Composer' }} />
            <Stack.Screen name="Team" component={TeamScreen} />
        </Stack.Navigator>
    )
}

function DrawerTabs() {
    const { user } = useAuth()
    const { can } = usePermissions()

    return (
        <MobileDrawer>
            <Tabs.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' }, tabBarStyle: { height: 68, paddingBottom: 8, paddingTop: 7 } }}>
                <Tabs.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarLabel: 'Home', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color} size={size} /> }} />
                <Tabs.Screen name="Composer" component={ComposerParityScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="create-outline" color={color} size={size} /> }} />
                <Tabs.Screen name="Connect" component={ConnectScreen} options={{ tabBarLabel: 'Connected', tabBarIcon: ({ color, size }) => <Ionicons name="link-outline" color={color} size={size} /> }} />
                <Tabs.Screen name="Settings" component={SettingsScreen} options={{ tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" color={color} size={size} /> }} />
            </Tabs.Navigator>
        </MobileDrawer>
    )
}
import { Tabs } from 'expo-router'
import React from 'react'
import { Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { HapticTab } from '@/components/haptic-tab'
import { IconSymbol } from '@/components/ui/icon-symbol'
import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'

interface TabBarLabelProps {
	focused: boolean
	color: string
}

const TabBarLabel: React.FC<TabBarLabelProps & { children: string }> = ({
	focused,
	color,
	children,
}) => (
	<Text
		style={{
			color,
			fontSize: 11,
			fontWeight: focused ? '600' : '500',
			marginTop: 4,
		}}
	>
		{children}
	</Text>
)

export default function TabLayout() {
	const colorScheme = useColorScheme()
	const isDark = colorScheme === 'dark'
	const insets = useSafeAreaInsets()

	return (
		<Tabs
			screenOptions={{
				tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
				tabBarInactiveTintColor: isDark ? '#8E8E93' : '#ADADB8',
				headerShown: true,
				headerStyle: {
					backgroundColor: isDark ? '#1A1A1A' : '#fff',
					borderBottomWidth: 1,
					borderBottomColor: isDark
						? 'rgba(255, 255, 255, 0.1)'
						: 'rgba(0, 0, 0, 0.1)',
				},
				headerTitleStyle: {
					fontWeight: '700',
					fontSize: 20,
					color: isDark ? '#fff' : '#000',
				},
				headerTintColor: isDark ? '#fff' : '#000',
				headerShadowVisible: false,
				tabBarButton: HapticTab,
				tabBarStyle: {
					backgroundColor: isDark ? '#1A1A1A' : '#fff',
					borderTopWidth: 1,
					borderTopColor: isDark
						? 'rgba(255, 255, 255, 0.1)'
						: 'rgba(0, 0, 0, 0.1)',
					elevation: 0,
					height: 60 + insets.bottom,
					paddingTop: 8,
					paddingBottom: 8 + insets.bottom,
					paddingHorizontal: 0,
				},
				tabBarLabelPosition: 'below-icon' as const,
				tabBarItemStyle: {
					paddingVertical: 4,
				},
			}}
		>
			<Tabs.Screen
				name='index'
				options={{
					title: 'Главная',
					headerShown: true,
					tabBarIcon: ({ color, size }) => (
						<IconSymbol size={size ?? 24} name='house.fill' color={color} />
					),
					tabBarLabel: ({ color, focused }) => (
						<TabBarLabel focused={focused} color={color}>
							Главная
						</TabBarLabel>
					),
				}}
			/>
			<Tabs.Screen
				name='catalog'
				options={{
					title: 'Каталог',
					headerShown: false,
					tabBarIcon: ({ color, size }) => (
						<IconSymbol size={size ?? 24} name='bag.fill' color={color} />
					),
					tabBarLabel: ({ color, focused }) => (
						<TabBarLabel focused={focused} color={color}>
							Каталог
						</TabBarLabel>
					),
				}}
			/>
		</Tabs>
	)
}

import { useColorScheme } from '@/hooks/use-color-scheme'
import { Stack } from 'expo-router'

export default function CatalogLayout() {
	const isDark = useColorScheme() === 'dark'

	return (
		<Stack
			screenOptions={{
				headerStyle: {
					backgroundColor: isDark ? '#1A1A1A' : '#fff',
				},
				headerTitleStyle: {
					fontWeight: '700',
					fontSize: 18,
					color: isDark ? '#fff' : '#000',
				},
				headerTintColor: isDark ? '#fff' : '#000',
				headerBackTitle: 'Назад',
				headerShadowVisible: false,
			}}
		>
			<Stack.Screen
				name='index'
				options={{
					title: 'Каталог',
					headerShown: true,
					headerShadowVisible: false,
				}}
			/>
			<Stack.Screen
				name='[id]'
				options={{
					title: 'Детали товара',
					headerShown: true,
				}}
			/>
		</Stack>
	)
}

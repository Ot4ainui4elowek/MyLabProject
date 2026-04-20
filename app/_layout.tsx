import { Stack } from 'expo-router'
import { MD3LightTheme, PaperProvider } from 'react-native-paper'
import { UsersProvider } from './UsersContext'

export default function RootLayout() {
	return (
		<PaperProvider theme={MD3LightTheme}>
			<UsersProvider>
				<Stack>
					<Stack.Screen name='index' options={{ headerShown: false }} />
					<Stack.Screen
						name='details/[id]'
						options={{
							headerShown: false,
						}}
					/>
				</Stack>
			</UsersProvider>
		</PaperProvider>
	)
}

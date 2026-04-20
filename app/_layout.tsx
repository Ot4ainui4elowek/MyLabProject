import { Stack } from 'expo-router'
import { MD3LightTheme, PaperProvider } from 'react-native-paper'
import { NotesProvider } from './NotesContext'

export default function RootLayout() {
	return (
		<PaperProvider theme={MD3LightTheme}>
			<NotesProvider>
				<Stack>
					<Stack.Screen name='index' options={{ headerShown: false }} />
					<Stack.Screen
						name='add-note'
						options={{
							headerShown: false,
							presentation: 'modal',
						}}
					/>
				</Stack>
			</NotesProvider>
		</PaperProvider>
	)
}

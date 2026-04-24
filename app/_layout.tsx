import { NotesProvider } from '@/services/notes'
import { Stack } from 'expo-router'
import { PaperProvider } from 'react-native-paper'

export default function RootLayout() {
	return (
		<PaperProvider>
			<NotesProvider>
				<Stack>
					<Stack.Screen name='index' options={{ headerShown: false }} />
					<Stack.Screen
						name='add-note'
						options={{ headerShown: false, presentation: 'modal' }}
					/>
					<Stack.Screen
						name='edit-note'
						options={{ headerShown: false, presentation: 'modal' }}
					/>
					<Stack.Screen name='note-detail' options={{ headerShown: false }} />
				</Stack>
			</NotesProvider>
		</PaperProvider>
	)
}

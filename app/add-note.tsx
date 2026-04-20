import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Appbar, Button, TextInput } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNotes } from './NotesContext'

export default function AddNoteScreen() {
	const router = useRouter()
	const { addNote } = useNotes()
	const [inputValue, setInputValue] = useState('')

	const handleAdd = () => {
		const trimmed = inputValue.trim()
		if (trimmed) {
			addNote(trimmed)
			router.back()
		}
	}

	const handleCancel = () => {
		router.back()
	}

	return (
		<SafeAreaView style={styles.root}>
			<Appbar.Header>
				<Appbar.BackAction onPress={handleCancel} />
				<Appbar.Content title='Добавить заметку' />
			</Appbar.Header>

			<View style={styles.container}>
				<TextInput
					mode='outlined'
					label='Текст заметки'
					placeholder='Введите текст...'
					value={inputValue}
					onChangeText={setInputValue}
					multiline
					numberOfLines={8}
					autoFocus
					style={styles.input}
				/>

				<Button
					mode='contained'
					onPress={handleAdd}
					style={styles.button}
					disabled={!inputValue.trim()}
				>
					Добавить
				</Button>

				<Button
					mode='outlined'
					onPress={handleCancel}
					style={styles.cancelButton}
				>
					Отмена
				</Button>
			</View>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	root: {
		flex: 1,
		backgroundColor: '#FFFFFF',
	},
	container: {
		flex: 1,
		padding: 20,
	},
	input: {
		marginBottom: 20,
		backgroundColor: '#FFFFFF',
	},
	button: {
		marginBottom: 12,
		borderRadius: 8,
	},
	cancelButton: {
		borderRadius: 8,
	},
})

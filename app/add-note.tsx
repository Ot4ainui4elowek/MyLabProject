import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Image, StyleSheet, View } from 'react-native'
import { Appbar, Button, IconButton, TextInput } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNotes } from './NotesContext'

export default function AddNoteScreen() {
	const router = useRouter()
	const { addNote } = useNotes()
	const [inputValue, setInputValue] = useState('')
	const [imageUri, setImageUri] = useState<string | null>(null)
	const [saving, setSaving] = useState(false)

	const saveImageAsBase64 = async (uri: string): Promise<string> => {
		try {
			const response = await fetch(uri)
			const blob = await response.blob()
			return new Promise((resolve, reject) => {
				const reader = new FileReader()
				reader.onload = () => {
					if (typeof reader.result === 'string') {
						resolve(reader.result)
					} else {
						reject(new Error('Failed to convert to base64'))
					}
				}
				reader.onerror = reject
				reader.readAsDataURL(blob)
			})
		} catch (error) {
			console.error('Ошибка преобразования изображения:', error)
			throw error
		}
	}

	const pickImageFromGallery = async () => {
		const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
		if (status !== 'granted') {
			Alert.alert('Ошибка', 'Нужно разрешение для доступа к галерее')
			return
		}

		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ImagePicker.MediaTypeOptions.Images,
			allowsEditing: true,
			aspect: [4, 3],
			quality: 0.8,
		})

		if (!result.canceled) {
			try {
				const base64Uri = await saveImageAsBase64(result.assets[0].uri)
				setImageUri(base64Uri)
			} catch (error) {
				Alert.alert('Ошибка', 'Не удалось обработать изображение')
			}
		}
	}

	const takePhoto = async () => {
		const { status } = await ImagePicker.requestCameraPermissionsAsync()
		if (status !== 'granted') {
			Alert.alert('Ошибка', 'Нужно разрешение для доступа к камере')
			return
		}

		const result = await ImagePicker.launchCameraAsync({
			allowsEditing: true,
			aspect: [4, 3],
			quality: 0.8,
		})

		if (!result.canceled) {
			try {
				const base64Uri = await saveImageAsBase64(result.assets[0].uri)
				setImageUri(base64Uri)
			} catch (error) {
				Alert.alert('Ошибка', 'Не удалось обработать изображение')
			}
		}
	}

	const removeImage = () => {
		setImageUri(null)
	}

	const handleAdd = async () => {
		const trimmed = inputValue.trim()
		if (!trimmed && !imageUri) {
			return
		}

		setSaving(true)
		try {
			await addNote(trimmed || 'Заметка с фото', imageUri || undefined)
			router.back()
		} catch (error) {
			console.error('Ошибка добавления заметки:', error)
		} finally {
			setSaving(false)
		}
	}

	return (
		<SafeAreaView style={styles.root}>
			<Appbar.Header>
				<Appbar.BackAction onPress={() => router.back()} />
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
					numberOfLines={4}
					autoFocus
					editable={!saving}
					style={styles.input}
				/>

				{imageUri && (
					<View style={styles.imageContainer}>
						<Image source={{ uri: imageUri }} style={styles.image} />
						<IconButton
							icon='close'
							size={20}
							onPress={removeImage}
							style={styles.removeImageButton}
						/>
					</View>
				)}

				<View style={styles.buttonRow}>
					<Button
						mode='outlined'
						onPress={pickImageFromGallery}
						icon='image'
						style={styles.imageButton}
						disabled={saving}
					>
						Галерея
					</Button>
					<Button
						mode='outlined'
						onPress={takePhoto}
						icon='camera'
						style={styles.imageButton}
						disabled={saving}
					>
						Камера
					</Button>
				</View>

				<Button
					mode='contained'
					onPress={handleAdd}
					style={styles.button}
					disabled={(!inputValue.trim() && !imageUri) || saving}
					loading={saving}
				>
					Добавить
				</Button>

				<Button
					mode='outlined'
					onPress={() => router.back()}
					style={styles.cancelButton}
					disabled={saving}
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
		marginBottom: 16,
		backgroundColor: '#FFFFFF',
	},
	imageContainer: {
		position: 'relative',
		marginBottom: 16,
		borderRadius: 12,
		overflow: 'hidden',
		backgroundColor: '#F5F5F5',
	},
	image: {
		width: '100%',
		height: 200,
		borderRadius: 12,
	},
	removeImageButton: {
		position: 'absolute',
		top: 8,
		right: 8,
		backgroundColor: 'rgba(0,0,0,0.5)',
	},
	buttonRow: {
		flexDirection: 'row',
		gap: 12,
		marginBottom: 16,
	},
	imageButton: {
		flex: 1,
		borderRadius: 8,
	},
	button: {
		borderRadius: 8,
		marginBottom: 12,
	},
	cancelButton: {
		borderRadius: 8,
	},
})
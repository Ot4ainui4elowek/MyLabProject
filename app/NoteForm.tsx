import { saveImagePermanently } from '@/services/notes'
import * as ImagePicker from 'expo-image-picker'
import { useState } from 'react'
import {
	Alert,
	Image,
	Pressable,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	View,
} from 'react-native'
import { ActivityIndicator, Text, TextInput } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'

const ACCENT = '#1C5FD6'

interface Props {
	initialText?: string
	initialDescription?: string
	initialImages?: string[]
	submitLabel: string
	headerTitle: string
	onSubmit: (
		text: string,
		description: string,
		imageUris: string[],
	) => Promise<void>
	onCancel: () => void
}

export default function NoteForm({
	initialText = '',
	initialDescription = '',
	initialImages = [],
	submitLabel,
	headerTitle,
	onSubmit,
	onCancel,
}: Props) {
	const [text, setText] = useState(initialText)
	const [description, setDescription] = useState(initialDescription)
	const [images, setImages] = useState<string[]>(initialImages)
	const [saving, setSaving] = useState(false)

	const pickImage = async (source: 'gallery' | 'camera') => {
		if (source === 'gallery') {
			const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
			if (status !== 'granted') {
				Alert.alert('Нет доступа', 'Разрешите доступ к галерее в настройках')
				return
			}
		} else {
			const { status } = await ImagePicker.requestCameraPermissionsAsync()
			if (status !== 'granted') {
				Alert.alert('Нет доступа', 'Разрешите доступ к камере в настройках')
				return
			}
		}

		const result =
			source === 'gallery'
				? await ImagePicker.launchImageLibraryAsync({
						mediaTypes: ImagePicker.MediaTypeOptions.Images,
						allowsEditing: true,
						aspect: [4, 3],
						quality: 0.8,
					})
				: await ImagePicker.launchCameraAsync({
						allowsEditing: true,
						aspect: [4, 3],
						quality: 0.8,
					})

		if (!result.canceled) {
			try {
				const permanentUri = await saveImagePermanently(result.assets[0].uri)
				setImages(prev => [...prev, permanentUri])
			} catch {
				Alert.alert('Ошибка', 'Не удалось сохранить изображение')
			}
		}
	}

	const removeImage = (uri: string) => {
		setImages(prev => prev.filter(u => u !== uri))
	}

	const handleSubmit = async () => {
		if (!text.trim() && images.length === 0) {
			Alert.alert('Пусто', 'Введите название или добавьте фото')
			return
		}
		setSaving(true)
		try {
			await onSubmit(text, description, images)
		} catch {
			Alert.alert('Ошибка', 'Не удалось сохранить задачу')
			setSaving(false)
		}
	}

	const canSave = (!!text.trim() || images.length > 0) && !saving

	return (
		<SafeAreaView style={styles.root}>
			{/* Мини-хедер */}
			<View style={styles.miniHeader}>
				<Text style={styles.miniHeaderTitle}>{headerTitle}</Text>
			</View>

			<ScrollView
				contentContainerStyle={styles.scroll}
				keyboardShouldPersistTaps='handled'
			>
				{/* Название */}
				<TextInput
					mode='outlined'
					placeholder='Название задачи'
					value={text}
					onChangeText={setText}
					autoFocus
					editable={!saving}
					style={styles.input}
					outlineStyle={styles.inputOutline}
					theme={{ colors: { primary: ACCENT, onSurfaceVariant: '#8E8E93' } }}
					contentStyle={styles.inputContent}
				/>

				{/* Описание */}
				<TextInput
					mode='outlined'
					placeholder='Описание (необязательно)'
					value={description}
					onChangeText={setDescription}
					multiline
					numberOfLines={4}
					editable={!saving}
					style={styles.input}
					outlineStyle={styles.inputOutline}
					theme={{ colors: { primary: ACCENT, onSurfaceVariant: '#8E8E93' } }}
					contentStyle={[
						styles.inputContent,
						{ paddingTop: 12, paddingBottom: 12 },
					]}
				/>

				{/* Сетка фото */}
				{images.length > 0 && (
					<View style={styles.imageGrid}>
						{images.map(uri => (
							<View key={uri} style={styles.imageThumbWrapper}>
								<Image
									source={{ uri }}
									style={styles.imageThumb}
									resizeMode='cover'
								/>
								<TouchableOpacity
									style={styles.removeBtn}
									onPress={() => removeImage(uri)}
									activeOpacity={0.8}
								>
									<Text style={styles.removeBtnText}>✕</Text>
								</TouchableOpacity>
							</View>
						))}
					</View>
				)}

				{/* Кнопки добавления фото */}
				<View style={styles.mediaRow}>
					<Pressable
						style={({ pressed }) => [
							styles.mediaBtn,
							pressed && styles.mediaBtnPressed,
						]}
						onPress={() => pickImage('gallery')}
						disabled={saving}
					>
						<Text style={styles.mediaBtnIcon}>🖼</Text>
						<Text style={styles.mediaBtnLabel}>Галерея</Text>
					</Pressable>
					<Pressable
						style={({ pressed }) => [
							styles.mediaBtn,
							pressed && styles.mediaBtnPressed,
						]}
						onPress={() => pickImage('camera')}
						disabled={saving}
					>
						<Text style={styles.mediaBtnIcon}>📷</Text>
						<Text style={styles.mediaBtnLabel}>Камера</Text>
					</Pressable>
				</View>

				{images.length > 0 && (
					<Text style={styles.imageCount}>{images.length} фото добавлено</Text>
				)}
			</ScrollView>

			<View style={styles.footer}>
				<TouchableOpacity
					style={styles.cancelBtn}
					onPress={onCancel}
					disabled={saving}
					activeOpacity={0.7}
				>
					<Text style={styles.cancelBtnText}>Отмена</Text>
				</TouchableOpacity>
				<TouchableOpacity
					style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
					onPress={handleSubmit}
					disabled={!canSave}
					activeOpacity={0.8}
				>
					{saving ? (
						<ActivityIndicator size={18} color='#fff' />
					) : (
						<Text style={styles.saveBtnText}>{submitLabel}</Text>
					)}
				</TouchableOpacity>
			</View>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	root: { flex: 1, backgroundColor: '#F2F2F7' },
	miniHeader: {
		backgroundColor: '#FFFFFF',
		paddingHorizontal: 20,
		paddingVertical: 14,
		borderBottomWidth: StyleSheet.hairlineWidth,
		borderBottomColor: '#C6C6C8',
	},
	miniHeaderTitle: { fontSize: 17, fontWeight: '600', color: '#000' },
	scroll: { padding: 20, gap: 14 },
	input: { backgroundColor: '#FFFFFF', fontSize: 15 },
	inputOutline: {
		borderRadius: 14,
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#C6C6C8',
	},
	inputContent: { fontSize: 15, lineHeight: 22 },
	imageGrid: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 10,
	},
	imageThumbWrapper: {
		width: '47%',
		borderRadius: 12,
		overflow: 'hidden',
		position: 'relative',
	},
	imageThumb: { width: '100%', height: 120 },
	removeBtn: {
		position: 'absolute',
		top: 6,
		right: 6,
		width: 26,
		height: 26,
		borderRadius: 13,
		backgroundColor: 'rgba(0,0,0,0.55)',
		alignItems: 'center',
		justifyContent: 'center',
	},
	removeBtnText: { color: '#fff', fontSize: 11, fontWeight: '600' },
	mediaRow: { flexDirection: 'row', gap: 12 },
	mediaBtn: {
		flex: 1,
		backgroundColor: '#FFFFFF',
		borderRadius: 14,
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#C6C6C8',
		paddingVertical: 18,
		alignItems: 'center',
		gap: 6,
	},
	mediaBtnPressed: { backgroundColor: '#E5E5EA' },
	mediaBtnIcon: { fontSize: 24 },
	mediaBtnLabel: { fontSize: 13, fontWeight: '500', color: '#3C3C43' },
	imageCount: { fontSize: 13, color: '#8E8E93', textAlign: 'center' },
	footer: {
		flexDirection: 'row',
		gap: 12,
		paddingHorizontal: 20,
		paddingTop: 12,
		paddingBottom: 20,
		backgroundColor: '#F2F2F7',
		borderTopWidth: StyleSheet.hairlineWidth,
		borderTopColor: '#C6C6C8',
	},
	cancelBtn: {
		flex: 1,
		backgroundColor: '#FFFFFF',
		borderRadius: 14,
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#C6C6C8',
		paddingVertical: 14,
		alignItems: 'center',
	},
	cancelBtnText: { fontSize: 15, fontWeight: '500', color: '#3C3C43' },
	saveBtn: {
		flex: 2,
		backgroundColor: '#1C5FD6',
		borderRadius: 14,
		paddingVertical: 14,
		alignItems: 'center',
		justifyContent: 'center',
	},
	saveBtnDisabled: { backgroundColor: '#A0B8E8' },
	saveBtnText: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
})

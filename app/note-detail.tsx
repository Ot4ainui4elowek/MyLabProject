import { useNotes } from '@/services/notes'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import {
	Alert,
	Dimensions,
	FlatList,
	Image,
	Modal,
	Pressable,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	View,
} from 'react-native'
import { IconButton, Text } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'

const ACCENT = '#1C5FD6'
const { width: SCREEN_W } = Dimensions.get('window')

export default function NoteDetailScreen() {
	const router = useRouter()
	const { id } = useLocalSearchParams<{ id: string }>()
	const { notes, removeNote, toggleDone } = useNotes()
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

	const note = notes.find(n => n.id === id)

	if (!note) {
		return (
			<SafeAreaView style={styles.root}>
				<View style={styles.notFound}>
					<Text style={styles.notFoundText}>Задача не найдена</Text>
					<TouchableOpacity
						onPress={() => router.back()}
						style={styles.backBtn}
					>
						<Text style={styles.backBtnText}>Назад</Text>
					</TouchableOpacity>
				</View>
			</SafeAreaView>
		)
	}

	const handleDelete = () => {
		Alert.alert('Удалить задачу?', 'Это действие нельзя отменить', [
			{ text: 'Отмена', style: 'cancel' },
			{
				text: 'Удалить',
				style: 'destructive',
				onPress: async () => {
					await removeNote(note.id)
					router.back()
				},
			},
		])
	}

	return (
		<SafeAreaView style={styles.root}>
			{/* Хедер */}
			<View style={styles.header}>
				<TouchableOpacity
					onPress={() => router.back()}
					style={styles.backIconBtn}
					activeOpacity={0.7}
				>
					<Text style={styles.backIcon}>‹</Text>
				</TouchableOpacity>
				<Text style={styles.headerTitle} numberOfLines={1}>
					Детали задачи
				</Text>
				<View style={styles.headerActions}>
					<IconButton
						icon='pencil-outline'
						size={20}
						iconColor={ACCENT}
						onPress={() =>
							router.push({ pathname: '/edit-note', params: { id: note.id } })
						}
						style={styles.headerIcon}
					/>
					<IconButton
						icon='delete-outline'
						size={20}
						iconColor='#FF3B30'
						onPress={handleDelete}
						style={styles.headerIcon}
					/>
				</View>
			</View>

			<ScrollView contentContainerStyle={styles.scroll}>
				{/* Статус и дата */}
				<View style={styles.metaRow}>
					<Pressable
						style={[styles.statusBadge, note.done && styles.statusBadgeDone]}
						onPress={() => toggleDone(note.id)}
					>
						<Text
							style={[styles.statusText, note.done && styles.statusTextDone]}
						>
							{note.done ? '✓  Выполнено' : '○  Активна'}
						</Text>
					</Pressable>
					<Text style={styles.metaDate}>
						{note.createdAt.toLocaleDateString('ru-RU', {
							day: '2-digit',
							month: 'long',
							year: 'numeric',
							hour: '2-digit',
							minute: '2-digit',
						})}
					</Text>
				</View>

				{/* Название */}
				<View style={styles.card}>
					<Text style={styles.cardLabel}>Название</Text>
					<Text style={[styles.noteTitle, note.done && styles.noteTitleDone]}>
						{note.text}
					</Text>
				</View>

				{/* Описание */}
				{!!note.description && (
					<View style={styles.card}>
						<Text style={styles.cardLabel}>Описание</Text>
						<Text style={styles.noteDescription}>{note.description}</Text>
					</View>
				)}

				{/* Фотографии */}
				{note.imageUris.length > 0 && (
					<View style={styles.card}>
						<Text style={styles.cardLabel}>
							Фотографии · {note.imageUris.length}
						</Text>
						<View style={styles.imageGrid}>
							{note.imageUris.map((uri, idx) => (
								<Pressable
									key={uri}
									style={styles.imageThumbWrapper}
									onPress={() => setLightboxIndex(idx)}
								>
									<Image
										source={{ uri }}
										style={styles.imageThumb}
										resizeMode='cover'
									/>
								</Pressable>
							))}
						</View>
					</View>
				)}

				{/* Редактировать */}
				<TouchableOpacity
					style={styles.editBtn}
					onPress={() =>
						router.push({ pathname: '/edit-note', params: { id: note.id } })
					}
					activeOpacity={0.8}
				>
					<Text style={styles.editBtnText}>Редактировать задачу</Text>
				</TouchableOpacity>

				{/* Удалить */}
				<TouchableOpacity
					style={styles.deleteBtn}
					onPress={handleDelete}
					activeOpacity={0.8}
				>
					<Text style={styles.deleteBtnText}>Удалить задачу</Text>
				</TouchableOpacity>
			</ScrollView>

			{/* Лайтбокс */}
			<Modal
				visible={lightboxIndex !== null}
				transparent
				animationType='fade'
				onRequestClose={() => setLightboxIndex(null)}
			>
				<View style={styles.lightbox}>
					<TouchableOpacity
						style={styles.lightboxClose}
						onPress={() => setLightboxIndex(null)}
					>
						<Text style={styles.lightboxCloseText}>✕</Text>
					</TouchableOpacity>
					<FlatList
						data={note.imageUris}
						horizontal
						pagingEnabled
						initialScrollIndex={lightboxIndex ?? 0}
						getItemLayout={(_, index) => ({
							length: SCREEN_W,
							offset: SCREEN_W * index,
							index,
						})}
						keyExtractor={uri => uri}
						renderItem={({ item }) => (
							<Image
								source={{ uri: item }}
								style={styles.lightboxImage}
								resizeMode='contain'
							/>
						)}
						showsHorizontalScrollIndicator={false}
					/>
					<Text style={styles.lightboxCounter}>
						{note.imageUris.length > 1
							? `Листайте для просмотра (${note.imageUris.length} фото)`
							: ''}
					</Text>
				</View>
			</Modal>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	root: { flex: 1, backgroundColor: '#F2F2F7' },
	notFound: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		gap: 16,
	},
	notFoundText: { fontSize: 16, color: '#8E8E93' },
	backBtn: {
		backgroundColor: ACCENT,
		borderRadius: 12,
		paddingHorizontal: 20,
		paddingVertical: 10,
	},
	backBtnText: { color: '#fff', fontWeight: '600' },

	// Хедер
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: '#FFFFFF',
		paddingHorizontal: 12,
		paddingVertical: 10,
		borderBottomWidth: StyleSheet.hairlineWidth,
		borderBottomColor: '#C6C6C8',
		gap: 4,
	},
	backIconBtn: { padding: 4 },
	backIcon: { fontSize: 30, color: ACCENT, lineHeight: 34 },
	headerTitle: {
		flex: 1,
		fontSize: 17,
		fontWeight: '600',
		color: '#000',
		marginLeft: 4,
	},
	headerActions: { flexDirection: 'row' },
	headerIcon: { margin: 0, width: 36, height: 36 },

	// Контент
	scroll: { padding: 20, gap: 12, paddingBottom: 40 },
	metaRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	statusBadge: {
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 20,
		backgroundColor: '#E5F0FF',
	},
	statusBadgeDone: { backgroundColor: '#E3F9EC' },
	statusText: { fontSize: 13, fontWeight: '600', color: ACCENT },
	statusTextDone: { color: '#1A8A3A' },
	metaDate: { fontSize: 12, color: '#8E8E93' },

	card: {
		backgroundColor: '#FFFFFF',
		borderRadius: 16,
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#C6C6C8',
		padding: 16,
		gap: 8,
	},
	cardLabel: {
		fontSize: 11,
		fontWeight: '600',
		color: '#8E8E93',
		textTransform: 'uppercase',
		letterSpacing: 0.5,
	},
	noteTitle: { fontSize: 20, fontWeight: '600', color: '#000', lineHeight: 26 },
	noteTitleDone: { textDecorationLine: 'line-through', color: '#8E8E93' },
	noteDescription: { fontSize: 15, color: '#3C3C43', lineHeight: 22 },

	imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
	imageThumbWrapper: { width: '47%', borderRadius: 10, overflow: 'hidden' },
	imageThumb: { width: '100%', height: 120 },

	editBtn: {
		backgroundColor: ACCENT,
		borderRadius: 14,
		paddingVertical: 14,
		alignItems: 'center',
		marginTop: 4,
	},
	editBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
	deleteBtn: {
		backgroundColor: '#FFFFFF',
		borderRadius: 14,
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#FF3B30',
		paddingVertical: 14,
		alignItems: 'center',
	},
	deleteBtnText: { fontSize: 15, fontWeight: '500', color: '#FF3B30' },

	// Лайтбокс
	lightbox: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.92)',
		justifyContent: 'center',
	},
	lightboxClose: {
		position: 'absolute',
		top: 52,
		right: 20,
		zIndex: 10,
		width: 36,
		height: 36,
		borderRadius: 18,
		backgroundColor: 'rgba(255,255,255,0.15)',
		alignItems: 'center',
		justifyContent: 'center',
	},
	lightboxCloseText: { color: '#fff', fontSize: 16, fontWeight: '600' },
	lightboxImage: { width: SCREEN_W, height: 400 },
	lightboxCounter: {
		textAlign: 'center',
		color: 'rgba(255,255,255,0.5)',
		fontSize: 13,
		marginTop: 16,
	},
})

import { NoteItem, useNotes } from '@/services/notes'
import { useRouter } from 'expo-router'
import { useMemo, useRef, useState } from 'react'
import {
	Animated,
	Image,
	Pressable,
	SectionList,
	StyleSheet,
	TouchableOpacity,
	View,
} from 'react-native'
import {
	ActivityIndicator,
	IconButton,
	Text,
	TextInput,
} from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'

type Filter = 'all' | 'active' | 'completed'

const FILTERS: { key: Filter; label: string }[] = [
	{ key: 'all', label: 'Все' },
	{ key: 'active', label: 'Активные' },
	{ key: 'completed', label: 'Выполненные' },
]

const ACCENT = '#1C5FD6'

function groupByDate(notes: NoteItem[]) {
	const today = new Date()
	today.setHours(0, 0, 0, 0)
	const yesterday = new Date(today)
	yesterday.setDate(yesterday.getDate() - 1)
	const groups: Record<string, NoteItem[]> = {}
	for (const note of notes) {
		const d = new Date(note.createdAt)
		d.setHours(0, 0, 0, 0)
		let key: string
		if (d.getTime() === today.getTime()) key = 'Сегодня'
		else if (d.getTime() === yesterday.getTime()) key = 'Вчера'
		else
			key = note.createdAt.toLocaleDateString('ru-RU', {
				day: '2-digit',
				month: 'long',
				year: 'numeric',
			})
		if (!groups[key]) groups[key] = []
		groups[key].push(note)
	}
	return Object.entries(groups).map(([title, data]) => ({ title, data }))
}

export default function NotesScreen() {
	const router = useRouter()
	const { notes, loading, toggleDone, removeNote } = useNotes()
	const [searchQuery, setSearchQuery] = useState('')
	const [filter, setFilter] = useState<Filter>('all')

	const filtered = useMemo(() => {
		let result = notes
		if (filter === 'active') result = notes.filter(n => !n.done)
		else if (filter === 'completed') result = notes.filter(n => n.done)
		if (searchQuery.trim())
			result = result.filter(
				n =>
					n.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
					n.description?.toLowerCase().includes(searchQuery.toLowerCase()),
			)
		return result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
	}, [notes, filter, searchQuery])

	const sections = useMemo(() => groupByDate(filtered), [filtered])

	const stats = useMemo(
		() => ({
			total: notes.length,
			active: notes.filter(n => !n.done).length,
			completed: notes.filter(n => n.done).length,
		}),
		[notes],
	)

	if (loading) {
		return (
			<SafeAreaView style={styles.root}>
				<View style={styles.loadingContainer}>
					<ActivityIndicator size='large' color={ACCENT} />
					<Text style={styles.loadingText}>Загрузка...</Text>
				</View>
			</SafeAreaView>
		)
	}

	return (
		<SafeAreaView style={styles.root}>
			<View style={styles.header}>
				<View style={styles.headerTop}>
					<View>
						<Text style={styles.headerTitle}>Задачи</Text>
						<Text style={styles.headerSub}>
							{stats.active} активных · {stats.completed} выполнено
						</Text>
					</View>
					<TouchableOpacity
						style={styles.addButton}
						onPress={() => router.push('/add-note')}
						activeOpacity={0.75}
					>
						<Text style={styles.addButtonText}>+</Text>
					</TouchableOpacity>
				</View>

				<TextInput
					mode='outlined'
					placeholder='Поиск по задачам...'
					value={searchQuery}
					onChangeText={setSearchQuery}
					style={styles.searchInput}
					outlineStyle={styles.searchOutline}
					left={<TextInput.Icon icon='magnify' color='#8E8E93' size={18} />}
					right={
						searchQuery ? (
							<TextInput.Icon
								icon='close'
								color='#8E8E93'
								size={16}
								onPress={() => setSearchQuery('')}
							/>
						) : null
					}
					theme={{ colors: { primary: ACCENT, onSurfaceVariant: '#8E8E93' } }}
					contentStyle={{ fontSize: 14 }}
				/>

				<View style={styles.filterRow}>
					{FILTERS.map(f => (
						<Pressable
							key={f.key}
							style={[
								styles.filterPill,
								filter === f.key && styles.filterPillActive,
							]}
							onPress={() => setFilter(f.key)}
						>
							<Text
								style={[
									styles.filterPillText,
									filter === f.key && styles.filterPillTextActive,
								]}
							>
								{f.label}
							</Text>
						</Pressable>
					))}
				</View>
			</View>

			<SectionList
				sections={sections}
				keyExtractor={item => item.id}
				contentContainerStyle={styles.listContent}
				stickySectionHeadersEnabled={false}
				ListEmptyComponent={
					<View style={styles.emptyBlock}>
						<Text style={styles.emptyIcon}>📋</Text>
						<Text style={styles.emptyTitle}>Нет задач</Text>
						<Text style={styles.emptySubtitle}>
							{searchQuery || filter !== 'all'
								? 'Ничего не найдено по заданным критериям'
								: 'Нажмите + чтобы добавить первую задачу'}
						</Text>
					</View>
				}
				renderSectionHeader={({ section: { title } }) => (
					<Text style={styles.sectionLabel}>{title}</Text>
				)}
				ItemSeparatorComponent={() => <View style={styles.separator} />}
				renderItem={({ item }) => (
					<NoteCard
						note={item}
						onToggleDone={toggleDone}
						onDelete={removeNote}
						onPress={() =>
							router.push({ pathname: '/note-detail', params: { id: item.id } })
						}
					/>
				)}
			/>
		</SafeAreaView>
	)
}

function NoteCard({
	note,
	onToggleDone,
	onDelete,
	onPress,
}: {
	note: NoteItem
	onToggleDone: (id: string) => void
	onDelete: (id: string) => void
	onPress: () => void
}) {
	const scale = useRef(new Animated.Value(1)).current

	return (
		<Animated.View style={[styles.noteCard, { transform: [{ scale }] }]}>
			<Pressable
				onPress={onPress}
				onPressIn={() =>
					Animated.spring(scale, {
						toValue: 0.97,
						useNativeDriver: true,
						speed: 30,
					}).start()
				}
				onPressOut={() =>
					Animated.spring(scale, {
						toValue: 1,
						useNativeDriver: true,
						speed: 20,
					}).start()
				}
			>
				{note.imageUris && note.imageUris.length > 0 && (
					<View style={styles.imageRow}>
						<Image
							source={{ uri: note.imageUris[0] }}
							style={[styles.noteImage, note.done && styles.noteImageDone]}
							resizeMode='cover'
						/>
						{note.imageUris.length > 1 && (
							<View style={styles.imageCountBadge}>
								<Text style={styles.imageCountText}>
									+{note.imageUris.length - 1}
								</Text>
							</View>
						)}
					</View>
				)}
				<View style={styles.noteBody}>
					<Text
						style={[styles.noteText, note.done && styles.noteTextDone]}
						numberOfLines={2}
					>
						{note.text}
					</Text>
					{!!note.description && (
						<Text style={styles.noteDesc} numberOfLines={2}>
							{note.description}
						</Text>
					)}
					<View style={styles.noteFooter}>
						<Text style={styles.noteDate}>
							{note.createdAt.toLocaleDateString('ru-RU', {
								day: '2-digit',
								month: '2-digit',
								year: 'numeric',
								hour: '2-digit',
								minute: '2-digit',
							})}
						</Text>
						<View style={styles.noteActions}>
							<IconButton
								icon={
									note.done
										? 'checkbox-marked-circle'
										: 'checkbox-blank-circle-outline'
								}
								size={20}
								iconColor={note.done ? '#34C759' : '#C7C7CC'}
								onPress={() => onToggleDone(note.id)}
								style={styles.actionIcon}
							/>
							<IconButton
								icon='delete-outline'
								size={20}
								iconColor='#FF3B30'
								onPress={() => onDelete(note.id)}
								style={styles.actionIcon}
							/>
						</View>
					</View>
				</View>
			</Pressable>
		</Animated.View>
	)
}

const styles = StyleSheet.create({
	root: { flex: 1, backgroundColor: '#F2F2F7' },
	loadingContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		gap: 12,
	},
	loadingText: { fontSize: 15, color: '#8E8E93' },
	header: {
		backgroundColor: '#FFFFFF',
		paddingHorizontal: 20,
		paddingTop: 8,
		paddingBottom: 14,
		borderBottomWidth: StyleSheet.hairlineWidth,
		borderBottomColor: '#C6C6C8',
		gap: 10,
	},
	headerTop: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	headerTitle: {
		fontSize: 28,
		fontWeight: '700',
		color: '#000',
		letterSpacing: -0.5,
	},
	headerSub: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
	addButton: {
		width: 34,
		height: 34,
		borderRadius: 17,
		backgroundColor: '#1C5FD6',
		alignItems: 'center',
		justifyContent: 'center',
	},
	addButtonText: {
		color: '#fff',
		fontSize: 22,
		lineHeight: 26,
		fontWeight: '300',
	},
	searchInput: { height: 38, backgroundColor: '#F2F2F7', fontSize: 14 },
	searchOutline: { borderRadius: 12, borderWidth: 0 },
	filterRow: { flexDirection: 'row', gap: 8 },
	filterPill: {
		paddingHorizontal: 14,
		paddingVertical: 6,
		borderRadius: 20,
		backgroundColor: '#E5E5EA',
	},
	filterPillActive: { backgroundColor: '#1C5FD6' },
	filterPillText: { fontSize: 13, fontWeight: '500', color: '#3C3C43' },
	filterPillTextActive: { color: '#FFFFFF' },
	listContent: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
	sectionLabel: {
		fontSize: 12,
		fontWeight: '600',
		color: '#8E8E93',
		textTransform: 'uppercase',
		letterSpacing: 0.5,
		marginBottom: 8,
		marginTop: 4,
	},
	separator: { height: 10 },
	noteCard: {
		backgroundColor: '#FFFFFF',
		borderRadius: 16,
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#C6C6C8',
		overflow: 'hidden',
	},
	imageRow: { position: 'relative' },
	noteImage: { width: '100%', height: 150 },
	noteImageDone: { opacity: 0.45 },
	imageCountBadge: {
		position: 'absolute',
		bottom: 8,
		right: 8,
		backgroundColor: 'rgba(0,0,0,0.55)',
		borderRadius: 10,
		paddingHorizontal: 8,
		paddingVertical: 3,
	},
	imageCountText: { color: '#fff', fontSize: 12, fontWeight: '600' },
	noteBody: { padding: 14 },
	noteText: { fontSize: 14, color: '#000', lineHeight: 20, fontWeight: '500' },
	noteTextDone: { textDecorationLine: 'line-through', color: '#8E8E93' },
	noteDesc: { fontSize: 13, color: '#8E8E93', marginTop: 4, lineHeight: 18 },
	noteFooter: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginTop: 8,
	},
	noteDate: { fontSize: 11, color: '#8E8E93' },
	noteActions: { flexDirection: 'row', marginRight: -8 },
	actionIcon: { margin: 0, width: 32, height: 32 },
	emptyBlock: {
		marginTop: 40,
		alignItems: 'center',
		padding: 24,
		backgroundColor: '#FFFFFF',
		borderRadius: 16,
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#C6C6C8',
	},
	emptyIcon: { fontSize: 32, marginBottom: 10 },
	emptyTitle: {
		fontSize: 16,
		fontWeight: '600',
		color: '#000',
		marginBottom: 6,
	},
	emptySubtitle: {
		fontSize: 13,
		color: '#8E8E93',
		textAlign: 'center',
		lineHeight: 18,
	},
})

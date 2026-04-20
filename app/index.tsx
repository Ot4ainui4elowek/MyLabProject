import { useRouter } from 'expo-router'
import { useMemo } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'
import {
	ActivityIndicator,
	Appbar,
	Card,
	IconButton,
	Text,
} from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNotes } from './NotesContext'

export default function NotesScreen() {
	const router = useRouter()
	const { notes, loading, addNote, toggleDone, removeNote } = useNotes()

	const stats = useMemo(
		() => ({
			total: notes.length,
			completed: notes.filter(note => note.done).length,
		}),
		[notes],
	)

	if (loading) {
		return (
			<SafeAreaView style={styles.root}>
				<Appbar.Header>
					<Appbar.Content title='Заметки' />
				</Appbar.Header>
				<View style={styles.loadingContainer}>
					<ActivityIndicator size='large' color='#0066CC' />
					<Text style={styles.loadingText}>Загрузка заметок...</Text>
				</View>
			</SafeAreaView>
		)
	}

	return (
		<SafeAreaView style={styles.root}>
			<Appbar.Header>
				<Appbar.Content title='Заметки' />
				<Appbar.Action
					icon='plus'
					onPress={() => router.push('/add-note')}
					size={28}
				/>
			</Appbar.Header>

			<View style={styles.container}>
				<View style={styles.statsRow}>
					<Card style={styles.statCard} mode='outlined'>
						<Card.Content>
							<Text variant='labelSmall'>Всего</Text>
							<Text style={styles.statValue}>{stats.total}</Text>
						</Card.Content>
					</Card>
					<Card style={styles.statCard} mode='outlined'>
						<Card.Content>
							<Text variant='labelSmall'>Выполнено</Text>
							<Text style={styles.statValue}>{stats.completed}</Text>
						</Card.Content>
					</Card>
				</View>

				<FlatList
					data={notes}
					keyExtractor={item => item.id}
					contentContainerStyle={styles.listContent}
					ListEmptyComponent={
						<View style={styles.emptyBlock}>
							<Text style={styles.emptyText}>
								Нет заметок. Нажмите + чтобы добавить.
							</Text>
						</View>
					}
					ItemSeparatorComponent={() => <View style={styles.separator} />}
					renderItem={({ item }) => (
						<Card style={styles.noteCard} mode='outlined'>
							{item.imageUri && (
								<Card.Cover
									source={{ uri: item.imageUri }}
									style={[styles.noteImage, item.done && styles.noteImageDone]}
								/>
							)}
							<Card.Title
								title={item.text}
								titleNumberOfLines={2}
								titleStyle={item.done ? styles.noteDoneText : styles.noteText}
								right={() => (
									<View style={styles.rightActions}>
										<IconButton
											icon={
												item.done
													? 'checkbox-marked-circle'
													: 'checkbox-blank-circle-outline'
											}
											size={24}
											onPress={() => toggleDone(item.id)}
										/>
										<IconButton
											icon='delete-outline'
											size={24}
											onPress={() => removeNote(item.id)}
										/>
									</View>
								)}
							/>
						</Card>
					)}
				/>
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
		padding: 16,
	},
	loadingContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		gap: 16,
	},
	loadingText: {
		fontSize: 16,
		color: '#666',
		marginTop: 8,
	},
	statsRow: {
		flexDirection: 'row',
		gap: 12,
		marginBottom: 16,
	},
	statCard: {
		flex: 1,
		borderRadius: 12,
	},
	statValue: {
		fontSize: 24,
		fontWeight: '700',
		marginTop: 4,
	},
	listContent: {
		paddingBottom: 16,
	},
	emptyBlock: {
		marginTop: 40,
		padding: 20,
		borderRadius: 12,
		backgroundColor: '#F5F5F5',
	},
	emptyText: {
		color: '#999',
		textAlign: 'center',
		fontSize: 14,
	},
	separator: {
		height: 8,
	},
	noteCard: {
		borderRadius: 12,
		backgroundColor: '#FFFFFF',
	},
	noteImage: {
		height: 150,
		borderTopLeftRadius: 12,
		borderTopRightRadius: 12,
	},
	noteImageDone: {
		opacity: 0.5,
	},
	noteText: {
		fontSize: 14,
		color: '#000',
	},
	noteDoneText: {
		fontSize: 14,
		textDecorationLine: 'line-through',
		color: '#999',
	},
	rightActions: {
		flexDirection: 'row',
	},
})

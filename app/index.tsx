import { useRouter } from 'expo-router'
import { FlatList, StyleSheet, View } from 'react-native'
import { ActivityIndicator, Appbar, Card, Text } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useUsers } from './UsersContext'

export default function UsersScreen() {
	const router = useRouter()
	const { users, loading, error, fetchUsers, selectUser } = useUsers()

	const handleUserPress = (userId: number) => {
		const user = users.find(u => u.id === userId)
		if (user) {
			selectUser(user)
			router.push(`/details/${userId}`)
		}
	}

	return (
		<SafeAreaView style={styles.root}>
			<Appbar.Header>
				<Appbar.Content title='Пользователи' />
			</Appbar.Header>

			<View style={styles.container}>
				{error && (
					<View style={styles.errorBlock}>
						<Text style={styles.errorText}>Ошибка: {error}</Text>
					</View>
				)}

				<FlatList
					data={users}
					keyExtractor={item => item.id.toString()}
					refreshing={loading}
					onRefresh={fetchUsers}
					contentContainerStyle={
						loading && users.length === 0 ? styles.centerContent : undefined
					}
					ListEmptyComponent={
						loading ? (
							<View style={styles.center}>
								<ActivityIndicator size='large' />
								<Text style={styles.loadingText}>Загрузка...</Text>
							</View>
						) : (
							<View style={styles.emptyBlock}>
								<Text style={styles.emptyText}>Нет пользователей</Text>
							</View>
						)
					}
					renderItem={({ item }) => (
						<Card
							style={styles.userCard}
							onPress={() => handleUserPress(item.id)}
						>
							<Card.Content>
								<Text style={styles.userName}>{item.name}</Text>
								<Text style={styles.userEmail}>{item.email}</Text>
							</Card.Content>
						</Card>
					)}
					ItemSeparatorComponent={() => <View style={styles.separator} />}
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
		padding: 12,
	},
	center: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
	},
	centerContent: {
		flexGrow: 1,
		justifyContent: 'center',
		alignItems: 'center',
	},
	loadingText: {
		marginTop: 12,
		color: '#666',
	},
	errorBlock: {
		padding: 12,
		backgroundColor: '#FFE5E5',
		borderRadius: 8,
		marginBottom: 12,
	},
	errorText: {
		color: '#C00',
		fontSize: 14,
	},
	userCard: {
		borderRadius: 12,
		marginVertical: 6,
	},
	userName: {
		fontSize: 16,
		fontWeight: '600',
		marginBottom: 4,
	},
	userEmail: {
		fontSize: 14,
		color: '#666',
	},
	emptyBlock: {
		padding: 20,
		justifyContent: 'center',
		alignItems: 'center',
	},
	emptyText: {
		color: '#999',
		fontSize: 14,
	},
	separator: {
		height: 4,
	},
})

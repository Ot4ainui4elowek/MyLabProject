import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import {
	ActivityIndicator,
	Appbar,
	Avatar,
	Card,
	Text,
} from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useUsers } from '../UsersContext'

interface UserDetails {
	id: number
	name: string
	email: string
	phone: string
	website: string
	company: {
		name: string
	}
	address: {
		street: string
		city: string
	}
}

export default function DetailsScreen() {
	const router = useRouter()
	const params = useLocalSearchParams()
	const { selectedUser } = useUsers()
	const [userDetails, setUserDetails] = useState<UserDetails | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		const fetchDetails = async () => {
			try {
				const userId = params.id
				const response = await fetch(
					`https://jsonplaceholder.typicode.com/users/${userId}`,
				)
				if (!response.ok) throw new Error('Ошибка загрузки')
				const data = await response.json()
				setUserDetails(data)
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Ошибка')
			} finally {
				setLoading(false)
			}
		}

		fetchDetails()
	}, [params.id])

	if (loading) {
		return (
			<SafeAreaView style={styles.root}>
				<Appbar.Header>
					<Appbar.BackAction onPress={() => router.back()} />
					<Appbar.Content title='Детали' />
				</Appbar.Header>
				<View style={styles.centerContent}>
					<ActivityIndicator size='large' />
					<Text style={styles.loadingText}>Загрузка...</Text>
				</View>
			</SafeAreaView>
		)
	}

	if (error) {
		return (
			<SafeAreaView style={styles.root}>
				<Appbar.Header>
					<Appbar.BackAction onPress={() => router.back()} />
					<Appbar.Content title='Детали' />
				</Appbar.Header>
				<View style={styles.centerContent}>
					<Text style={styles.errorText}>❌ {error}</Text>
				</View>
			</SafeAreaView>
		)
	}

	if (!userDetails) {
		return (
			<SafeAreaView style={styles.root}>
				<Appbar.Header>
					<Appbar.BackAction onPress={() => router.back()} />
					<Appbar.Content title='Детали' />
				</Appbar.Header>
				<View style={styles.centerContent}>
					<Text style={styles.emptyText}>Пользователь не найден</Text>
				</View>
			</SafeAreaView>
		)
	}

	const initials = userDetails.name
		.split(' ')
		.map(n => n[0])
		.join('')
		.toUpperCase()

	return (
		<SafeAreaView style={styles.root}>
			<Appbar.Header>
				<Appbar.BackAction onPress={() => router.back()} />
				<Appbar.Content title='Детали' />
			</Appbar.Header>

			<ScrollView
				style={styles.container}
				contentContainerStyle={styles.content}
			>
				{/* Заголовок с аватаром */}
				<View style={styles.headerSection}>
					<Avatar.Text size={80} label={initials} style={styles.avatar} />
					<Text style={styles.name}>{userDetails.name}</Text>
					<Text style={styles.company}>{userDetails.company?.name}</Text>
				</View>

				{/* Контакты */}
				<Card style={styles.section}>
					<Card.Title title='Контакты' />
					<Card.Content style={styles.sectionContent}>
						<InfoRow icon='email' label='Email' value={userDetails.email} />
						<View style={styles.divider} />
						<InfoRow icon='phone' label='Телефон' value={userDetails.phone} />
						<View style={styles.divider} />
						<InfoRow icon='web' label='Веб-сайт' value={userDetails.website} />
					</Card.Content>
				</Card>

				{/* Адрес */}
				<Card style={styles.section}>
					<Card.Title title='Адрес' />
					<Card.Content style={styles.sectionContent}>
						<InfoRow
							icon='map-marker'
							label='Улица'
							value={userDetails.address?.street || 'Не указано'}
						/>
						<View style={styles.divider} />
						<InfoRow
							icon='city'
							label='Город'
							value={userDetails.address?.city || 'Не указано'}
						/>
					</Card.Content>
				</Card>

				<View style={styles.spacer} />
			</ScrollView>
		</SafeAreaView>
	)
}

interface InfoRowProps {
	icon: string
	label: string
	value: string
}

function InfoRow({ icon, label, value }: InfoRowProps) {
	return (
		<View style={styles.infoRow}>
			<View style={styles.iconWrapper}>
				<MaterialCommunityIcons name={icon as any} size={20} color='#0066CC' />
			</View>
			<View style={styles.infoContent}>
				<Text style={styles.infoLabel}>{label}</Text>
				<Text style={styles.infoValue}>{value}</Text>
			</View>
		</View>
	)
}

const styles = StyleSheet.create({
	root: {
		flex: 1,
		backgroundColor: '#F8F9FA',
	},
	container: {
		flex: 1,
	},
	content: {
		padding: 16,
		paddingBottom: 24,
	},
	centerContent: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 20,
	},
	loadingText: {
		marginTop: 12,
		fontSize: 16,
		color: '#666',
	},
	errorText: {
		fontSize: 16,
		color: '#C00',
		textAlign: 'center',
	},
	emptyText: {
		fontSize: 16,
		color: '#999',
	},

	/* Заголовок */
	headerSection: {
		alignItems: 'center',
		marginBottom: 28,
		paddingVertical: 16,
	},
	avatar: {
		backgroundColor: '#0066CC',
		marginBottom: 12,
	},
	name: {
		fontSize: 24,
		fontWeight: '700',
		color: '#000',
		marginBottom: 4,
	},
	company: {
		fontSize: 14,
		color: '#666',
		fontStyle: 'italic',
	},

	/* Секции */
	section: {
		marginBottom: 16,
		borderRadius: 12,
		elevation: 2,
	},
	sectionContent: {
		paddingTop: 0,
		paddingHorizontal: 16,
		paddingBottom: 16,
	},

	/* Информационная строка */
	infoRow: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 12,
	},
	iconWrapper: {
		width: 40,
		height: 40,
		borderRadius: 8,
		backgroundColor: '#E8F0FE',
		justifyContent: 'center',
		alignItems: 'center',
		marginRight: 12,
	},
	infoContent: {
		flex: 1,
	},
	infoLabel: {
		fontSize: 12,
		color: '#999',
		marginBottom: 2,
		fontWeight: '500',
	},
	infoValue: {
		fontSize: 15,
		color: '#000',
		fontWeight: '500',
	},
	divider: {
		height: 1,
		backgroundColor: '#E8E8E8',
		marginHorizontal: -16,
	},

	spacer: {
		height: 20,
	},
})

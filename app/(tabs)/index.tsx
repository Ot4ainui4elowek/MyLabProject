import { Image } from 'expo-image'
import {
	Pressable,
	ScrollView,
	StyleSheet,
	TextInput,
	View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useState } from 'react'

interface UserProfile {
	name: string
	work: string
	description: string
	projects: number
	followers: number
	following: number
}

export default function HomeScreen() {
	const colorScheme = useColorScheme()
	const isDark = colorScheme === 'dark'
	const [isEditing, setIsEditing] = useState(false)
	const [user, setUser] = useState<UserProfile>({
		name: 'Александр',
		work: 'React Native Разработчик',
		description:
			'Увлечён разработкой мобильных приложений на React Native. Люблю создавать красивый и функциональный UI.',
		projects: 42,
		followers: 128,
		following: 86,
	})
	const setUserData = <K extends keyof UserProfile>(
		key: K,
		value: UserProfile[K],
	) => {
		setUser(prev => ({ ...prev, [key]: value }))
	}

	const handleEditProfile = () => {
		setIsEditing(prev => !prev)
	}

	return (
		<ThemedView style={styles.container}>
			{isEditing ? (
				// ЭКРАН РЕДАКТИРОВАНИЯ
				<ScrollView
					style={styles.editContainer}
					showsVerticalScrollIndicator={false}
				>
					<ThemedText type='title' style={styles.editTitle}>
						Редактирование профиля
					</ThemedText>

					{/* Поле Имя */}
					<View style={styles.fieldContainer}>
						<ThemedText style={styles.fieldLabel}>Имя</ThemedText>
						<TextInput
							style={[
								styles.textInput,
								isDark ? styles.textInputDark : styles.textInputLight,
							]}
							placeholderTextColor={isDark ? '#999' : '#CCC'}
							value={user.name}
							onChangeText={text => setUserData('name', text)}
							placeholder='Введите имя'
						/>
					</View>

					{/* Поле Должность */}
					<View style={styles.fieldContainer}>
						<ThemedText style={styles.fieldLabel}>Должность</ThemedText>
						<TextInput
							style={[
								styles.textInput,
								isDark ? styles.textInputDark : styles.textInputLight,
							]}
							placeholderTextColor={isDark ? '#999' : '#CCC'}
							value={user.work}
							onChangeText={text => setUserData('work', text)}
							placeholder='Введите должность'
						/>
					</View>

					{/* Поле Описание */}
					<View style={styles.fieldContainer}>
						<ThemedText style={styles.fieldLabel}>Описание</ThemedText>
						<TextInput
							style={[
								styles.textInputMulti,
								isDark ? styles.textInputDark : styles.textInputLight,
							]}
							placeholderTextColor={isDark ? '#999' : '#CCC'}
							value={user.description}
							onChangeText={text => setUserData('description', text)}
							placeholder='Введите описание'
							multiline
							numberOfLines={4}
							textAlignVertical='top'
						/>
					</View>

					{/* Кнопки */}
					<View style={styles.buttonContainer}>
						<Pressable
							style={({ pressed }) => [
								styles.saveButton,
								isDark ? styles.saveButtonDark : styles.saveButtonLight,
								pressed && styles.buttonPressed,
							]}
							onPress={handleEditProfile}
						>
							<ThemedText style={styles.saveButtonText}>Сохранить</ThemedText>
						</Pressable>
						<Pressable
							style={({ pressed }) => [
								styles.cancelButton,
								isDark ? styles.cancelButtonDark : styles.cancelButtonLight,
								pressed && styles.buttonPressed,
							]}
							onPress={handleEditProfile}
						>
							<ThemedText style={styles.cancelButtonText}>Отмена</ThemedText>
						</Pressable>
					</View>
				</ScrollView>
			) : (
				// ЭКРАН ПРОФИЛЯ
				<>
					{/* Профиль карточка */}
					<View
						style={[
							styles.profileCard,
							isDark ? styles.profileCardDark : styles.profileCardLight,
						]}
					>
						{/* Аватар */}
						<Image
							source={require('@/assets/images/partial-react-logo.png')}
							style={styles.avatar}
							contentFit='cover'
						/>

						{/* Имя пользователя */}
						<ThemedText type='title' style={styles.username}>
							{user.name}
						</ThemedText>

						{/* Должность/Статус */}
						<ThemedText style={styles.status}>{user.work}</ThemedText>

						{/* Описание */}
						<ThemedText style={styles.description}>
							{user.description}
						</ThemedText>

						{/* Кнопка редактирования */}
						<Pressable
							style={({ pressed }) => [
								styles.editButton,
								isDark ? styles.editButtonDark : styles.editButtonLight,
								pressed && styles.editButtonPressed,
							]}
							onPress={handleEditProfile}
						>
							<ThemedText style={styles.editButtonText}>
								Редактировать профиль
							</ThemedText>
						</Pressable>
					</View>

					{/* Статистика */}
					<View style={styles.statsContainer}>
						<View style={styles.statItem}>
							<ThemedText type='subtitle' style={styles.statNumber}>
								{user.projects}
							</ThemedText>
							<ThemedText style={styles.statLabel}>Проектов</ThemedText>
						</View>
						<View style={styles.divider} />
						<View style={styles.statItem}>
							<ThemedText type='subtitle' style={styles.statNumber}>
								{user.followers}
							</ThemedText>
							<ThemedText style={styles.statLabel}>Подписчиков</ThemedText>
						</View>
						<View style={styles.divider} />
						<View style={styles.statItem}>
							<ThemedText type='subtitle' style={styles.statNumber}>
								{user.following}
							</ThemedText>
							<ThemedText style={styles.statLabel}>Подписан</ThemedText>
						</View>
					</View>
				</>
			)}
		</ThemedView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: 'flex-start',
		alignItems: 'center',
		paddingTop: 38,
		paddingHorizontal: 20,
		paddingBottom: 20,
	},
	editContainer: {
		width: '100%',
		paddingTop: 20,
	},
	editTitle: {
		textAlign: 'center',
		marginBottom: 32,
		fontSize: 28,
	},
	fieldContainer: {
		marginBottom: 24,
	},
	fieldLabel: {
		fontSize: 14,
		fontWeight: '600',
		marginBottom: 8,
		color: '#666',
	},
	textInput: {
		width: '100%',
		borderRadius: 12,
		paddingHorizontal: 16,
		paddingVertical: 12,
		fontSize: 16,
		borderWidth: 1.5,
	},
	textInputLight: {
		backgroundColor: '#F5F5F5',
		borderColor: '#DDD',
		color: '#000',
	},
	textInputDark: {
		backgroundColor: '#1A1A1A',
		borderColor: '#444',
		color: '#FFF',
	},
	textInputMulti: {
		width: '100%',
		borderRadius: 12,
		paddingHorizontal: 16,
		paddingVertical: 12,
		fontSize: 16,
		borderWidth: 1.5,
		minHeight: 120,
	},
	buttonContainer: {
		marginTop: 32,
		gap: 12,
	},
	saveButton: {
		width: '100%',
		paddingVertical: 14,
		borderRadius: 12,
		alignItems: 'center',
		justifyContent: 'center',
	},
	saveButtonLight: {
		backgroundColor: '#0A7EA4',
	},
	saveButtonDark: {
		backgroundColor: '#0099CC',
	},
	saveButtonText: {
		fontSize: 16,
		fontWeight: '600',
		color: '#FFF',
	},
	cancelButton: {
		width: '100%',
		paddingVertical: 14,
		borderRadius: 12,
		alignItems: 'center',
		justifyContent: 'center',
		borderWidth: 2,
	},
	cancelButtonLight: {
		backgroundColor: '#F5F5F5',
		borderColor: '#DDD',
	},
	cancelButtonDark: {
		backgroundColor: '#2C2C2C',
		borderColor: '#444',
	},
	cancelButtonText: {
		fontSize: 16,
		fontWeight: '600',
		color: '#666',
	},
	buttonPressed: {
		opacity: 0.7,
	},
	profileCard: {
		width: '100%',
		borderRadius: 24,
		paddingVertical: 32,
		paddingHorizontal: 24,
		alignItems: 'center',
		marginBottom: 24,
		// iOS тень
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.15,
		shadowRadius: 16,
		// Android тень
		elevation: 8,
	},
	profileCardLight: {
		backgroundColor: '#F5F5F5',
	},
	profileCardDark: {
		backgroundColor: '#2C2C2C',
	},
	avatar: {
		width: 120,
		height: 120,
		borderRadius: 60,
		marginBottom: 20,
		borderWidth: 3,
		borderColor: '#0A7EA4',
	},
	username: {
		marginBottom: 8,
		textAlign: 'center',
		fontSize: 28,
		fontWeight: '700',
	},
	status: {
		fontSize: 16,
		textAlign: 'center',
		marginBottom: 16,
		color: '#666',
		fontWeight: '500',
	},
	description: {
		fontSize: 14,
		textAlign: 'center',
		lineHeight: 22,
		marginBottom: 24,
		color: '#999',
		paddingHorizontal: 8,
	},
	editButton: {
		width: '100%',
		paddingVertical: 14,
		borderRadius: 12,
		alignItems: 'center',
		justifyContent: 'center',
		borderWidth: 2,
		marginTop: 8,
	},
	editButtonLight: {
		backgroundColor: '#E8F5FC',
		borderColor: '#0A7EA4',
	},
	editButtonDark: {
		backgroundColor: '#1A4D5C',
		borderColor: '#0099CC',
	},
	editButtonPressed: {
		opacity: 0.8,
	},
	editButtonText: {
		fontSize: 16,
		fontWeight: '600',
		color: '#0A7EA4',
	},
	statsContainer: {
		width: '100%',
		flexDirection: 'row',
		justifyContent: 'space-around',
		alignItems: 'center',
		backgroundColor: 'transparent',
		paddingVertical: 20,
		borderTopWidth: 1,
		borderTopColor: '#E0E0E0',
	},
	statItem: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
	},
	statNumber: {
		fontSize: 24,
		fontWeight: '700',
		color: '#0A7EA4',
		marginBottom: 4,
	},
	statLabel: {
		fontSize: 12,
		color: '#999',
		fontWeight: '500',
	},
	divider: {
		width: 1,
		height: 40,
		backgroundColor: '#E0E0E0',
		marginHorizontal: 8,
	},
})

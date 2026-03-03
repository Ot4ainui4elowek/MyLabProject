import { Image } from 'expo-image'
import {
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	TextInput,
	View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useRouter } from 'expo-router'
import { Product, products as allProducts } from './catalog/products'

import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useMemo, useState } from 'react'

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
	const router = useRouter()
	const insets = useSafeAreaInsets()
	const isIOS = Platform.OS === 'ios'
	// promo products and navigation
	const products: Product[] = allProducts
	const promo = products[0]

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
	const s = useMemo(
		() => styles(isDark, insets.bottom),
		[isDark, insets.bottom],
	)

	return (
		<ThemedView style={s.container}>
			{isEditing ? (
				// ЭКРАН РЕДАКТИРОВАНИЯ
				<ScrollView
					style={s.editContainer}
					contentContainerStyle={s.scrollContent}
					showsVerticalScrollIndicator={false}
				>
					<ThemedText type='title' style={s.editTitle}>
						Редактирование профиля
					</ThemedText>

					{/* Поле Имя */}
					<View style={s.fieldContainer}>
						<ThemedText style={s.fieldLabel}>Имя</ThemedText>
						<TextInput
							style={[s.textInput, isDark ? s.textInputDark : s.textInputLight]}
							placeholderTextColor={isDark ? '#999' : '#CCC'}
							value={user.name}
							onChangeText={text => setUserData('name', text)}
							placeholder='Введите имя'
						/>
					</View>

					{/* Поле Должность */}
					<View style={s.fieldContainer}>
						<ThemedText style={s.fieldLabel}>Должность</ThemedText>
						<TextInput
							style={[s.textInput, isDark ? s.textInputDark : s.textInputLight]}
							placeholderTextColor={isDark ? '#999' : '#CCC'}
							value={user.work}
							onChangeText={text => setUserData('work', text)}
							placeholder='Введите должность'
						/>
					</View>

					{/* Поле Описание */}
					<View style={s.fieldContainer}>
						<ThemedText style={s.fieldLabel}>Описание</ThemedText>
						<TextInput
							style={[
								s.textInputMulti,
								isDark ? s.textInputDark : s.textInputLight,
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
					<View style={s.buttonContainer}>
						<Pressable
							style={({ pressed }) => [
								s.saveButton,
								isDark ? s.saveButtonDark : s.saveButtonLight,
								pressed && s.buttonPressed,
							]}
							onPress={handleEditProfile}
						>
							<ThemedText style={s.saveButtonText}>Сохранить</ThemedText>
						</Pressable>
						<Pressable
							style={({ pressed }) => [
								s.cancelButton,
								isDark ? s.cancelButtonDark : s.cancelButtonLight,
								pressed && s.buttonPressed,
							]}
							onPress={handleEditProfile}
						>
							<ThemedText style={s.cancelButtonText}>Отмена</ThemedText>
						</Pressable>
					</View>
				</ScrollView>
			) : (
				// ЭКРАН ПРОФИЛЯ
				<ScrollView
					style={s.profileContainer}
					contentContainerStyle={s.profileScrollContent}
					showsVerticalScrollIndicator={false}
				>
					{/* промо-предложение и переход */}

					{/* Профиль карточка */}
					<View
						style={[
							s.profileCard,
							isDark ? s.profileCardDark : s.profileCardLight,
						]}
					>
						{/* Аватар */}
						<Image
							source={require('@/assets/images/partial-react-logo.png')}
							style={s.avatar}
							contentFit='cover'
						/>

						{/* Имя пользователя */}
						<ThemedText type='title' style={s.username}>
							{user.name}
						</ThemedText>

						{/* Должность/Статус */}
						<ThemedText style={s.status}>{user.work}</ThemedText>

						{/* Описание */}
						<ThemedText style={s.description}>{user.description}</ThemedText>

						{/* Кнопка редактирования */}
						<Pressable
							style={({ pressed }) => [
								s.editButton,
								isDark ? s.editButtonDark : s.editButtonLight,
								pressed && s.editButtonPressed,
							]}
							onPress={handleEditProfile}
						>
							<ThemedText style={s.editButtonText}>
								Редактировать профиль
							</ThemedText>
						</Pressable>
					</View>

					{/* Статистика */}
					<View style={s.statsContainer}>
						<View style={s.statItem}>
							<ThemedText type='subtitle' style={s.statNumber}>
								{user.projects}
							</ThemedText>
							<ThemedText style={s.statLabel}>Проектов</ThemedText>
						</View>
						<View style={s.divider} />
						<View style={s.statItem}>
							<ThemedText type='subtitle' style={s.statNumber}>
								{user.followers}
							</ThemedText>
							<ThemedText style={s.statLabel}>Подписчиков</ThemedText>
						</View>
						<View style={s.divider} />
						<View style={s.statItem}>
							<ThemedText type='subtitle' style={s.statNumber}>
								{user.following}
							</ThemedText>
							<ThemedText style={s.statLabel}>Подписан</ThemedText>
						</View>
					</View>
				</ScrollView>
			)}
		</ThemedView>
	)
}

const styles = (isDark: boolean, bottomInset: number) =>
	StyleSheet.create({
		container: {
			flex: 1,
			justifyContent: 'flex-start',
			alignItems: 'center',
		},
		editContainer: {
			flex: 1,
			width: '100%',
		},
		scrollContent: {
			paddingTop: 20,
			paddingHorizontal: 20,
			paddingBottom: 100 + bottomInset,
		},
		profileContainer: {
			flex: 1,
			width: '100%',
		},
		profileScrollContent: {
			paddingHorizontal: 20,
			paddingTop: 12,
			paddingBottom: 100 + bottomInset,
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
		promoContainer: {
			width: '100%',
			marginBottom: 24,
		},
		promoCard: {
			flexDirection: 'row',
			alignItems: 'center',
			borderRadius: 12,
			overflow: 'hidden',
			shadowColor: '#000',
			shadowOffset: { width: 0, height: 4 },
			shadowOpacity: 0.1,
			shadowRadius: 8,
			elevation: 4,
		},
		promoImage: {
			width: '50%' as const,
			height: 150,
			resizeMode: 'cover' as const,
		},
		promoInfo: {
			flex: 1,
			padding: 16,
			justifyContent: 'center',
			backgroundColor: '#0A7EA4',
		},
		promoName: {
			color: '#fff',
			fontSize: 16,
			fontWeight: '700',
			marginBottom: 8,
		},
		promoPrice: {
			color: '#fff',
			fontSize: 18,
			fontWeight: '700',
		},
		goCatalogButton: {
			width: '100%',
			paddingVertical: 14,
			borderRadius: 12,
			backgroundColor: '#0A7EA4',
			alignItems: 'center',
			marginBottom: 24,
			shadowColor: '#000',
			shadowOffset: { width: 0, height: 4 },
			shadowOpacity: 0.1,
			shadowRadius: 8,
			elevation: 4,
		},
		goCatalogText: {
			color: '#fff',
			fontSize: 16,
			fontWeight: '600',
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
			marginTop: 20,
			borderTopWidth: 1,
			borderTopColor: isDark
				? 'rgba(255, 255, 255, 0.1)'
				: 'rgba(0, 0, 0, 0.1)',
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
			backgroundColor: isDark
				? 'rgba(255, 255, 255, 0.1)'
				: 'rgba(0, 0, 0, 0.1)',
			marginHorizontal: 8,
		},
	})

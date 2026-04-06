import { useLocalSearchParams } from 'expo-router'
import { Image, ScrollView, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { getProductById, Product } from './products'

export const unstable_settings = {
	tabBarStyle: { display: 'none' },
}
console.log('123')
export default function ProductDetails() {
	const { id } = useLocalSearchParams<{ id: string }>()
	const isDark = useColorScheme() === 'dark'

	const product: Product | undefined = getProductById(id)

	if (!product) {
		return (
			<ThemedView style={styles(isDark).container}>
				<ThemedText>Товар не найден</ThemedText>
			</ThemedView>
		)
	}

	return (
		<ThemedView style={styles(isDark).container}>
			<ScrollView
				style={{ flex: 1 }}
				contentContainerStyle={styles(isDark).content}
				showsVerticalScrollIndicator={false}
			>
				<Image source={product.image} style={styles(isDark).image} />

				<View style={styles(isDark).infoContainer}>
					<ThemedText type='title' style={styles(isDark).title}>
						{product.name}
					</ThemedText>

					<ThemedText style={styles(isDark).price}>{product.price}</ThemedText>

					<View style={styles(isDark).badgeContainer}>
						<View style={styles(isDark).badge}>
							<ThemedText style={styles(isDark).badgeText}>
								{product.category}
							</ThemedText>
						</View>
						<View style={styles(isDark).badge}>
							<ThemedText style={styles(isDark).badgeText}>
								⭐ {product.rating}
							</ThemedText>
						</View>
					</View>

					<ThemedText style={styles(isDark).description}>
						{product.description}
					</ThemedText>
				</View>
			</ScrollView>
		</ThemedView>
	)
}

const styles = (isDark: boolean) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: isDark ? '#1A1A1A' : '#fff',
		},
		content: {
			paddingBottom: 80,
		},
		image: {
			width: '100%',
			height: 300,
			backgroundColor: isDark ? '#2C2C2C' : '#F5F5F5',
		},
		infoContainer: {
			paddingHorizontal: 20,
			paddingTop: 24,
		},
		title: {
			fontSize: 28,
			fontWeight: '700',
			marginBottom: 8,
			color: isDark ? '#fff' : '#000',
		},
		price: {
			fontSize: 24,
			fontWeight: '700',
			color: '#0A7EA4',
			marginBottom: 16,
		},
		badgeContainer: {
			flexDirection: 'row',
			gap: 8,
			marginBottom: 20,
		},
		badge: {
			backgroundColor: isDark ? '#2C2C2C' : '#F5F5F5',
			paddingHorizontal: 12,
			paddingVertical: 6,
			borderRadius: 8,
		},
		badgeText: {
			fontSize: 12,
			fontWeight: '600',
			color: isDark ? '#ccc' : '#666',
		},
		description: {
			fontSize: 16,
			lineHeight: 24,
			color: isDark ? '#ccc' : '#333',
		},
	})

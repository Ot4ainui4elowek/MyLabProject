import { useRouter } from 'expo-router'
import {
	FlatList,
	Image,
	Pressable,
	StyleSheet,
	TextInput,
	useColorScheme,
	View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { useState } from 'react'
import { products as allProducts, Product } from './products'

const productsConst: Product[] = allProducts

export default function CatalogScreen() {
	const router = useRouter()
	const isDark = useColorScheme() === 'dark'
	let searchTimeout: number | null = null
	const [products, setProducts] = useState<Product[]>(productsConst)
	const debouncedSearch = (query: string) => {
		if (query.trim() === '') {
			setProducts(productsConst)
			searchTimeout && clearTimeout(searchTimeout)
			return
		}
		if (searchTimeout) {
			clearTimeout(searchTimeout)
		}
		searchTimeout = setTimeout(() => {
			setProducts(prev =>
				prev.filter(product =>
					product.name.toLowerCase().includes(query.toLowerCase()),
				),
			)
			console.log('Searching for:', query)
		}, 3 * 1000)
	}
	const renderItem = ({ item }: { item: Product }) => (
		<Pressable
			style={styles(isDark).item}
			onPress={() =>
				router.push({
					pathname: '/catalog/[id]',
					params: { id: item.id },
				})
			}
		>
			<Image source={item.image} style={styles(isDark).itemImage} />
			<View style={styles(isDark).itemInfo}>
				<ThemedText style={styles(isDark).itemName}>{item.name}</ThemedText>
				<ThemedText style={styles(isDark).itemCategory}>
					{item.category}
				</ThemedText>
				<ThemedText style={styles(isDark).itemPrice}>{item.price}</ThemedText>
			</View>
		</Pressable>
	)

	return (
		<ThemedView style={{ flex: 1 }}>
			<FlatList
				data={products}
				keyExtractor={i => i.id}
				renderItem={renderItem}
				contentContainerStyle={styles(isDark).list}
				ListHeaderComponent={
					<View style={styles(isDark).headerContainer}>
						<ThemedText type='title' style={styles(isDark).headerTitle}>
							Товары
						</ThemedText>
						<TextInput
							onChangeText={debouncedSearch}
							placeholder='Поиск товаров...'
							placeholderTextColor={isDark ? '#666' : '#999'}
							style={styles(isDark).searchInput}
						/>
					</View>
				}
				stickyHeaderIndices={[0]}
			/>
		</ThemedView>
	)
}

const styles = (isDark: boolean) =>
	StyleSheet.create({
		headerContainer: {
			paddingHorizontal: 16,
			paddingTop: 16,
			paddingBottom: 12,
			borderBottomWidth: 1,
			borderBottomColor: isDark
				? 'rgba(255, 255, 255, 0.1)'
				: 'rgba(0, 0, 0, 0.1)',
		},
		headerTitle: {
			fontSize: 28,
			fontWeight: '700',
			marginBottom: 12,
		},
		searchInput: {
			backgroundColor: isDark ? '#2C2C2C' : '#F5F5F5',
			borderRadius: 10,
			paddingHorizontal: 14,
			paddingVertical: 10,
			fontSize: 16,
			color: isDark ? '#fff' : '#000',
			borderWidth: 1,
			borderColor: isDark ? '#444' : '#E0E0E0',
		},
		list: {
			paddingHorizontal: 16,
		},
		item: {
			flexDirection: 'row',
			alignItems: 'center',
			padding: 12,
			marginTop: 12,
			borderRadius: 12,
			backgroundColor: isDark ? '#2C2C2C' : '#F5F5F5',
		},
		itemImage: {
			width: 60,
			height: 60,
			marginRight: 12,
			borderRadius: 8,
		},
		itemName: {
			fontSize: 16,
			fontWeight: '600',
		},
		itemInfo: {
			flex: 1,
		},
		itemCategory: {
			fontSize: 12,
			color: '#888',
			marginTop: 2,
		},
		itemPrice: {
			fontSize: 14,
			fontWeight: '700',
			color: '#0A7EA4',
			marginTop: 4,
		},
	})

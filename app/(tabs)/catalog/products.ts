export interface Product {
	id: string
	name: string
	image: any // require asset
	description: string
	price: string
	category: string
	rating: number
}

export const products: Product[] = [
	{
		id: '1',
		name: 'Новый гаджет',
		image: require('@/assets/images/partial-react-logo.png'),
		description:
			'Современный гаджет, который делает вашу жизнь проще. Отличается высокой производительностью и стильным дизайном.',
		price: '9 999 ₽',
		category: 'Электроника',
		rating: 4.5,
	},
	{
		id: '2',
		name: 'Другой товар',
		image: require('@/assets/images/partial-react-logo.png'),
		description:
			'Уникальный товар для повседневного использования. Лёгкий, удобный и надёжный.',
		price: '2 499 ₽',
		category: 'Аксессуары',
		rating: 4.0,
	},
]

export function getProductById(id: string): Product | undefined {
	return products.find(p => p.id === id)
}

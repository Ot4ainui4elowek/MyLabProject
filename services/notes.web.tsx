import AsyncStorage from '@react-native-async-storage/async-storage'
import {
	createContext,
	ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from 'react'

const STORAGE_KEY = '@notes_app_v2'
const IMAGES_STORAGE_KEY = '@notes_images_v2'

export interface NoteItem {
	id: string
	text: string
	description: string
	done: boolean
	imageUris: string[]
	createdAt: Date
	updatedAt: Date
}

// На вебе URI — это ключ в localStorage, getImageUri возвращает base64
export function getImageUri(imageId: string): string {
	try {
		const images = JSON.parse(localStorage.getItem(IMAGES_STORAGE_KEY) || '{}')
		return images[imageId] || ''
	} catch (e) {
		console.warn('Failed to get image:', e)
		return ''
	}
}

interface NotesContextType {
	notes: NoteItem[]
	loading: boolean
	addNote: (
		text: string,
		description: string,
		imageUris: string[],
	) => Promise<void>
	updateNote: (
		id: string,
		text: string,
		description: string,
		imageUris: string[],
	) => Promise<void>
	toggleDone: (id: string) => Promise<void>
	removeNote: (id: string) => Promise<void>
}

const NotesContext = createContext<NotesContextType | undefined>(undefined)

// Сохраняет изображение в localStorage и возвращает base64 data URI напрямую
// чтобы <Image source={{ uri }}> работал без getImageUri
export async function saveImagePermanently(tempUri: string): Promise<string> {
	try {
		const response = await fetch(tempUri)
		const blob = await response.blob()
		const reader = new FileReader()

		return new Promise((resolve, reject) => {
			reader.onload = () => {
				const base64 = reader.result as string
				// Сохраняем в localStorage по ключу для последующего удаления
				const imageId = `img_${Date.now()}_${Math.random().toString(36).slice(2)}`
				try {
					const images = JSON.parse(
						localStorage.getItem(IMAGES_STORAGE_KEY) || '{}',
					)
					images[imageId] = base64
					localStorage.setItem(IMAGES_STORAGE_KEY, JSON.stringify(images))
				} catch (e) {
					console.warn('localStorage full, skipping cache:', e)
				}
				// Возвращаем сам base64 — он работает в <Image source={{ uri }}> напрямую
				resolve(base64)
			}
			reader.onerror = reject
			reader.readAsDataURL(blob)
		})
	} catch (e) {
		console.error('Error saving image:', e)
		throw e
	}
}

async function deleteImageFile(_uri: string) {
	// base64 URI — нечего удалять с диска,
	// localStorage очищается при removeNote через перебор всех ключей если нужно
}

async function scheduleNoteNotification(_text: string) {
	// Уведомления не поддерживаются на вебе
}

export function NotesProvider({ children }: { children: ReactNode }) {
	const [notes, setNotes] = useState<NoteItem[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		const load = async () => {
			try {
				const stored = await AsyncStorage.getItem(STORAGE_KEY)
				if (stored) {
					const parsed = JSON.parse(stored)
					const withDates = parsed.map((n: any) => ({
						...n,
						imageUris: n.imageUris ?? (n.imageUri ? [n.imageUri] : []),
						description: n.description ?? '',
						createdAt: new Date(n.createdAt),
						updatedAt: new Date(n.updatedAt ?? n.createdAt),
					}))
					setNotes(Array.isArray(withDates) ? withDates : [])
				}
			} catch (e) {
				console.error('Ошибка загрузки:', e)
			} finally {
				setLoading(false)
			}
		}
		load()
	}, [])

	const save = useCallback(async (data: NoteItem[]) => {
		try {
			await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data))
		} catch (e) {
			console.error('Ошибка сохранения:', e)
		}
	}, [])

	const addNote = useCallback(
		async (text: string, description: string, imageUris: string[]) => {
			const newNote: NoteItem = {
				id: Date.now().toString(),
				text: text.trim() || 'Задача без названия',
				description: description.trim(),
				done: false,
				imageUris,
				createdAt: new Date(),
				updatedAt: new Date(),
			}
			const updated = [newNote, ...notes]
			setNotes(updated)
			await save(updated)
			await scheduleNoteNotification(newNote.text)
		},
		[notes, save],
	)

	const updateNote = useCallback(
		async (
			id: string,
			text: string,
			description: string,
			imageUris: string[],
		) => {
			const updated = notes.map(n =>
				n.id === id
					? {
							...n,
							text: text.trim(),
							description: description.trim(),
							imageUris,
							updatedAt: new Date(),
						}
					: n,
			)
			setNotes(updated)
			await save(updated)
		},
		[notes, save],
	)

	const toggleDone = useCallback(
		async (id: string) => {
			const updated = notes.map(n =>
				n.id === id ? { ...n, done: !n.done, updatedAt: new Date() } : n,
			)
			setNotes(updated)
			await save(updated)
		},
		[notes, save],
	)

	const removeNote = useCallback(
		async (id: string) => {
			const updated = notes.filter(n => n.id !== id)
			setNotes(updated)
			await save(updated)
		},
		[notes, save],
	)

	return (
		<NotesContext.Provider
			value={{ notes, loading, addNote, updateNote, toggleDone, removeNote }}
		>
			{children}
		</NotesContext.Provider>
	)
}

export function useNotes() {
	const ctx = useContext(NotesContext)
	if (!ctx) throw new Error('useNotes must be used within NotesProvider')
	return ctx
}

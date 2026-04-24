import AsyncStorage from '@react-native-async-storage/async-storage'
import * as FileSystem from 'expo-file-system'

import {
	createContext,
	ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from 'react'
import { Platform } from 'react-native'

// Dynamic import of expo-notifications - only on native platforms
let Notifications: any = null
if (Platform.OS !== 'web') {
	try {
		Notifications = require('expo-notifications')
		Notifications.setNotificationHandler({
			handleNotification: async () => ({
				shouldShowAlert: true,
				shouldPlaySound: true,
				shouldSetBadge: false,
				shouldShowBanner: true,
				shouldShowList: true,
			}),
		})
	} catch (e) {
		console.warn('Failed to initialize notifications:', e)
	}
}

const STORAGE_KEY = '@notes_app_v2'
const IMAGES_DIR = FileSystem.Directory + 'note_images/'

export interface NoteItem {
	id: string
	text: string
	description: string
	done: boolean
	imageUris: string[]
	createdAt: Date
	updatedAt: Date
}

// For native, just return the URI as-is
export function getImageUri(uri: string): string {
	return uri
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

async function ensureImagesDir() {
	const info = await FileSystem.getInfoAsync(IMAGES_DIR)
	if (!info.exists) {
		await FileSystem.makeDirectoryAsync(IMAGES_DIR, { intermediates: true })
	}
}

export async function saveImagePermanently(tempUri: string): Promise<string> {
	await ensureImagesDir()
	const filename = `img_${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`
	const dest = IMAGES_DIR + filename
	await FileSystem.copyAsync({ from: tempUri, to: dest })
	return dest
}

async function deleteImageFile(uri: string) {
	try {
		if (uri.startsWith(IMAGES_DIR)) {
			const info = await FileSystem.getInfoAsync(uri)
			if (info.exists) await FileSystem.deleteAsync(uri)
		}
	} catch (e) {
		console.warn('Не удалось удалить файл:', e)
	}
}

async function scheduleNoteNotification(text: string) {
	// Notifications are not fully supported on web
	if (Platform.OS === 'web') return

	try {
		const { status } = await Notifications.requestPermissionsAsync()
		if (status !== 'granted') return
		await Notifications.scheduleNotificationAsync({
			content: {
				title: 'Напоминание о задаче',
				body: text.length > 60 ? text.slice(0, 60) + '...' : text,
			},
			trigger: {
				seconds: 60,
				type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, // ✅ правильный тип
				repeats: false,
			},
		})
	} catch (e) {
		console.warn('Уведомление не удалось запланировать:', e)
	}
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
			const old = notes.find(n => n.id === id)
			if (old) {
				const removed = old.imageUris.filter(u => !imageUris.includes(u))
				for (const uri of removed) await deleteImageFile(uri)
			}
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
			const note = notes.find(n => n.id === id)
			if (note) {
				for (const uri of note.imageUris) await deleteImageFile(uri)
			}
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

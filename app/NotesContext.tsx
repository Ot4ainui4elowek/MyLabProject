import AsyncStorage from '@react-native-async-storage/async-storage'
import {
	createContext,
	ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from 'react'

const STORAGE_KEY = '@notes_app'

interface NoteItem {
	id: string
	text: string
	done: boolean
	imageUri?: string
}

interface NotesContextType {
	notes: NoteItem[]
	loading: boolean
	addNote: (text: string, imageUri?: string) => Promise<void>
	toggleDone: (id: string) => Promise<void>
	removeNote: (id: string) => Promise<void>
}

const NotesContext = createContext<NotesContextType | undefined>(undefined)

export function NotesProvider({ children }: { children: ReactNode }) {
	const [notes, setNotes] = useState<NoteItem[]>([])
	const [loading, setLoading] = useState(true)

	// Загрузка заметок из AsyncStorage при инициализации
	useEffect(() => {
		const loadNotes = async () => {
			try {
				const stored = await AsyncStorage.getItem(STORAGE_KEY)
				if (stored) {
					const parsed = JSON.parse(stored)
					setNotes(Array.isArray(parsed) ? parsed : [])
				}
			} catch (error) {
				console.error('Ошибка загрузки заметок:', error)
			} finally {
				setLoading(false)
			}
		}
		loadNotes()
	}, [])

	// Сохранение в AsyncStorage
	const saveToStorage = useCallback(async (notesToSave: NoteItem[]) => {
		try {
			await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notesToSave))
		} catch (error) {
			console.error('Ошибка сохранения заметок:', error)
		}
	}, [])

	const addNote = useCallback(
		async (text: string, imageUri?: string) => {
			const newNotes = [
				{ id: Date.now().toString(), text, done: false, imageUri },
				...notes,
			]
			setNotes(newNotes)
			await saveToStorage(newNotes)
		},
		[notes, saveToStorage],
	)

	const toggleDone = useCallback(
		async (id: string) => {
			const newNotes = notes.map(note =>
				note.id === id ? { ...note, done: !note.done } : note,
			)
			setNotes(newNotes)
			await saveToStorage(newNotes)
		},
		[notes, saveToStorage],
	)

	const removeNote = useCallback(
		async (id: string) => {
			const newNotes = notes.filter(note => note.id !== id)
			setNotes(newNotes)
			await saveToStorage(newNotes)
		},
		[notes, saveToStorage],
	)

	return (
		<NotesContext.Provider
			value={{ notes, loading, addNote, toggleDone, removeNote }}
		>
			{children}
		</NotesContext.Provider>
	)
}

export function useNotes() {
	const context = useContext(NotesContext)
	if (!context) {
		throw new Error('useNotes must be used within NotesProvider')
	}
	return context
}

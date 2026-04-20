import { createContext, ReactNode, useContext, useState } from 'react'

interface NoteItem {
	id: string
	text: string
	done: boolean
}

interface NotesContextType {
	notes: NoteItem[]
	addNote: (text: string) => void
	toggleDone: (id: string) => void
	removeNote: (id: string) => void
}

const NotesContext = createContext<NotesContextType | undefined>(undefined)

export function NotesProvider({ children }: { children: ReactNode }) {
	const [notes, setNotes] = useState<NoteItem[]>([])

	const addNote = (text: string) => {
		setNotes(prev => [
			{ id: Date.now().toString(), text, done: false },
			...prev,
		])
	}

	const toggleDone = (id: string) => {
		setNotes(prev =>
			prev.map(note => (note.id === id ? { ...note, done: !note.done } : note)),
		)
	}

	const removeNote = (id: string) => {
		setNotes(prev => prev.filter(note => note.id !== id))
	}

	return (
		<NotesContext.Provider value={{ notes, addNote, toggleDone, removeNote }}>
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

import { useNotes } from '@/services/notes'
import { useLocalSearchParams, useRouter } from 'expo-router'
import NoteForm from './NoteForm'

export default function EditNoteScreen() {
	const router = useRouter()
	const { id } = useLocalSearchParams<{ id: string }>()
	const { notes, updateNote } = useNotes()

	const note = notes.find(n => n.id === id)

	if (!note) {
		router.back()
		return null
	}

	return (
		<NoteForm
			headerTitle='Редактировать задачу'
			submitLabel='Сохранить'
			initialText={note.text}
			initialDescription={note.description}
			initialImages={note.imageUris}
			onSubmit={async (text, description, imageUris) => {
				await updateNote(id, text, description, imageUris)
				router.back()
			}}
			onCancel={() => router.back()}
		/>
	)
}

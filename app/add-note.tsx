import { useNotes } from '@/services/notes'
import { useRouter } from 'expo-router'
import NoteForm from './NoteForm'

export default function AddNoteScreen() {
	const router = useRouter()
	const { addNote } = useNotes()

	return (
		<NoteForm
			headerTitle='Новая задача'
			submitLabel='Добавить'
			onSubmit={async (text, description, imageUris) => {
				await addNote(text, description, imageUris)
				router.back()
			}}
			onCancel={() => router.back()}
		/>
	)
}

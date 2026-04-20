import {
	createContext,
	ReactNode,
	useCallback,
	useContext,
	useEffect,
	useState,
} from 'react'

export interface User {
	id: number
	name: string
	email: string
	phone?: string
	website?: string
	company?: {
		name: string
	}
	address?: {
		street?: string
		city?: string
	}
}

interface UsersContextType {
	users: User[]
	loading: boolean
	error: string | null
	selectedUser: User | null
	fetchUsers: () => Promise<void>
	selectUser: (user: User) => void
	clearError: () => void
}

const UsersContext = createContext<UsersContextType | undefined>(undefined)

export function UsersProvider({ children }: { children: ReactNode }) {
	const [users, setUsers] = useState<User[]>([])
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [selectedUser, setSelectedUser] = useState<User | null>(null)

	const fetchUsers = useCallback(async () => {
		setLoading(true)
		setError(null)
		try {
			const response = await fetch('https://jsonplaceholder.typicode.com/users')
			if (!response.ok) throw new Error('Ошибка загрузки')
			const data = await response.json()
			setUsers(data)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Неизвестная ошибка')
		} finally {
			setLoading(false)
		}
	}, [])

	const selectUser = (user: User) => {
		setSelectedUser(user)
	}

	const clearError = () => {
		setError(null)
	}

	useEffect(() => {
		fetchUsers()
	}, [fetchUsers])

	return (
		<UsersContext.Provider
			value={{
				users,
				loading,
				error,
				selectedUser,
				fetchUsers,
				selectUser,
				clearError,
			}}
		>
			{children}
		</UsersContext.Provider>
	)
}

export function useUsers() {
	const context = useContext(UsersContext)
	if (!context) {
		throw new Error('useUsers must be used within UsersProvider')
	}
	return context
}

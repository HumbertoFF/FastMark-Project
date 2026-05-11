import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faToggleOn, faToggleOff, faUser, faShield } from '@fortawesome/free-solid-svg-icons'

export default function AdminUsers() {
  const queryClient = useQueryClient()

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/admin/users').then(r => r.data),
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/admin/users/${id}/toggle`),
    onSuccess: () => queryClient.invalidateQueries(['admin-users']),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-violet-400 text-2xl animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Usuários</h1>
        <p className="text-gray-400 text-sm mt-1">{users.length} usuário(s)</p>
      </div>

      <div className="space-y-3">
        {users.map(u => (
          <div key={u.id} className={`bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4 ${!u.active && 'opacity-60'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${u.role === 'ADMIN' ? 'bg-violet-600/20' : 'bg-indigo-600/20'}`}>
              <FontAwesomeIcon icon={u.role === 'ADMIN' ? faShield : faUser}
                className={u.role === 'ADMIN' ? 'text-violet-400' : 'text-indigo-400'} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-white font-medium text-sm">{u.name}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-violet-500/20 text-violet-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                  {u.role}
                </span>
                {!u.active && <span className="text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded">Inativo</span>}
              </div>
              <p className="text-gray-500 text-xs mt-0.5">{u.email}</p>
              {u.tenantName && <p className="text-gray-600 text-xs">{u.tenantName}</p>}
            </div>
            {u.role !== 'ADMIN' && (
              <button onClick={() => toggleMutation.mutate(u.id)}>
                <FontAwesomeIcon icon={u.active ? faToggleOn : faToggleOff}
                  className={`text-xl ${u.active ? 'text-violet-400' : 'text-gray-600'}`} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

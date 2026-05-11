import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faToggleOn, faToggleOff } from '@fortawesome/free-solid-svg-icons'

export default function AdminThemes() {
  const queryClient = useQueryClient()

  const { data: themes = [], isLoading } = useQuery({
    queryKey: ['admin-themes'],
    queryFn: () => api.get('/admin/themes').then(r => r.data),
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/admin/themes/${id}/toggle`),
    onSuccess: () => queryClient.invalidateQueries(['admin-themes']),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-violet-400 text-2xl animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Temas</h1>
        <p className="text-gray-400 text-sm mt-1">{themes.length} tema(s) disponíveis</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {themes.map(t => (
          <div key={t.id} className={`bg-gray-900 border border-gray-800 rounded-xl overflow-hidden ${!t.active && 'opacity-60'}`}>
            {/* Preview */}
            <div className="h-20 relative" style={{ backgroundColor: t.bgColor }}>
              <div className="absolute inset-0 flex items-center px-4 gap-2">
                <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: t.primaryColor }} />
                <div className="flex-1">
                  <div className="h-2 rounded mb-1 w-3/4" style={{ backgroundColor: t.textColor, opacity: 0.8 }} />
                  <div className="h-1.5 rounded w-1/2" style={{ backgroundColor: t.textColor, opacity: 0.4 }} />
                </div>
                <div className="w-12 h-6 rounded-full" style={{ backgroundColor: t.accentColor }} />
              </div>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-white font-medium text-sm">{t.name}</p>
                <p className="text-gray-500 text-xs capitalize">{t.category}</p>
              </div>
              <button onClick={() => toggleMutation.mutate(t.id)}>
                <FontAwesomeIcon icon={t.active ? faToggleOn : faToggleOff}
                  className={`text-xl ${t.active ? 'text-violet-400' : 'text-gray-600'}`} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

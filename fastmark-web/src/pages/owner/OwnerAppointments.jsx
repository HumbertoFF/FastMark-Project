import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faCalendarDays, faCheck, faTimes, faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons'
import ConfirmModal from '../../components/ui/ConfirmModal'

const STATUS_LABELS = {
  CONFIRMED: { label: 'Confirmado', color: 'bg-emerald-500/20 text-emerald-400' },
  PENDING:   { label: 'Pendente',   color: 'bg-yellow-500/20 text-yellow-400'  },
  CANCELLED: { label: 'Cancelado',  color: 'bg-red-500/20 text-red-400'        },
  COMPLETED: { label: 'Concluído',  color: 'bg-blue-500/20 text-blue-400'      },
  NO_SHOW:   { label: 'Não compareceu', color: 'bg-gray-500/20 text-gray-400'  },
}

export default function OwnerAppointments() {
  const queryClient = useQueryClient()
  const today = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000)
    .toISOString().split('T')[0]

  const [start, setStart] = useState(today)
  const [end, setEnd]     = useState(today)
  const [phoneSearch, setPhoneSearch] = useState('')
  const [activeSearch, setActiveSearch] = useState('')  // telefone que foi efetivamente buscado
  const [cancelTarget, setCancelTarget] = useState(null)

  // Busca por período (padrão)
  const { data: byPeriod = [], isLoading: loadingPeriod } = useQuery({
    queryKey: ['owner-appointments', start, end],
    queryFn: () => api.get(`/owner/appointments?start=${start}&end=${end}`).then(r => r.data),
    enabled: !activeSearch,
  })

  // Busca por telefone
  const { data: byPhone = [], isLoading: loadingPhone } = useQuery({
    queryKey: ['owner-appointments-client', activeSearch],
    queryFn: () => api.get(`/owner/appointments/client/${activeSearch}`).then(r => r.data),
    enabled: !!activeSearch,
  })

  const appointments = activeSearch ? byPhone : byPeriod
  const isLoading    = activeSearch ? loadingPhone : loadingPeriod

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/owner/appointments/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries(['owner-appointments']),
  })

  const cancelMutation = useMutation({
    mutationFn: (id) => api.delete(`/owner/appointments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['owner-appointments'])
      queryClient.invalidateQueries(['owner-appointments-client'])
      setCancelTarget(null)
    },
  })

  const handlePhoneSearch = (e) => {
    e.preventDefault()
    const digits = phoneSearch.replace(/\D/g, '')
    if (digits.length >= 8) setActiveSearch(digits)
  }

  const clearSearch = () => {
    setPhoneSearch('')
    setActiveSearch('')
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Agendamentos</h1>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Busca por telefone */}
        <form onSubmit={handlePhoneSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
            <input
              type="text"
              value={phoneSearch}
              onChange={e => setPhoneSearch(e.target.value)}
              placeholder="Buscar por telefone..."
              inputMode="numeric"
              className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors">
            Buscar
          </button>
          {activeSearch && (
            <button type="button" onClick={clearSearch}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg px-3 py-2 text-sm transition-colors flex items-center gap-1.5">
              <FontAwesomeIcon icon={faXmark} /> Limpar
            </button>
          )}
        </form>

        {/* Filtro de período — ocultado durante busca por telefone */}
        {!activeSearch && (
          <div className="flex gap-2 flex-wrap">
            <div>
              <label className="text-xs text-gray-400 block mb-1">De</label>
              <input type="date" value={start} onChange={e => setStart(e.target.value)}
                className="bg-gray-900 border border-gray-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Até</label>
              <input type="date" value={end} onChange={e => setEnd(e.target.value)}
                className="bg-gray-900 border border-gray-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
        )}
      </div>

      {/* Indicador de busca ativa */}
      {activeSearch && (
        <p className="text-sm text-indigo-400 mb-4">
          Histórico do cliente: <span className="font-mono">{activeSearch}</span>
          {' '}· {appointments.length} agendamento(s)
        </p>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-2xl animate-spin" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <FontAwesomeIcon icon={faCalendarDays} className="text-4xl mb-3" />
          <p>{activeSearch ? 'Nenhum agendamento encontrado para esse telefone' : 'Nenhum agendamento no período'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map(a => {
            const st = STATUS_LABELS[a.status] || STATUS_LABELS.PENDING
            return (
              <div key={a.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white font-medium">{a.clientName}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${st.color}`}>{st.label}</span>
                    </div>
                    <p className="text-gray-400 text-sm">{a.clientPhone}</p>
                    <p className="text-gray-400 text-sm mt-1">
                      {new Date(a.appointmentDate + 'T00:00:00').toLocaleDateString('pt-BR')} às {a.appointmentTime?.slice(0,5)}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">{a.serviceNames?.join(', ')} · {a.professionalName}</p>
                    <p className="text-emerald-400 text-sm font-semibold mt-1">R$ {Number(a.totalPrice).toFixed(2)}</p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {a.status === 'CONFIRMED' && (
                      <button
                        onClick={() => statusMutation.mutate({ id: a.id, status: 'COMPLETED' })}
                        disabled={statusMutation.isPending}
                        className="flex items-center gap-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50">
                        <FontAwesomeIcon icon={faCheck} /> Concluir
                      </button>
                    )}
                    {(a.status === 'CONFIRMED' || a.status === 'PENDING') && (
                      <button
                        onClick={() => setCancelTarget(a.id)}
                        className="flex items-center gap-1.5 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors">
                        <FontAwesomeIcon icon={faTimes} /> Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmModal
        open={cancelTarget !== null}
        onOpenChange={(open) => { if (!open) setCancelTarget(null) }}
        title="Cancelar agendamento?"
        description="O agendamento será marcado como cancelado. O horário ficará disponível novamente."
        confirmLabel="Cancelar agendamento"
        cancelLabel="Voltar"
        variant="danger"
        loading={cancelMutation.isPending}
        onConfirm={() => cancelMutation.mutate(cancelTarget)}
      />
    </div>
  )
}

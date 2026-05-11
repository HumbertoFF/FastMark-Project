// OwnerAppointments.jsx
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faCalendarDays, faCheck, faTimes, faEye } from '@fortawesome/free-solid-svg-icons'

const STATUS_LABELS = {
  CONFIRMED: { label: 'Confirmado', color: 'bg-emerald-500/20 text-emerald-400' },
  PENDING: { label: 'Pendente', color: 'bg-yellow-500/20 text-yellow-400' },
  CANCELLED: { label: 'Cancelado', color: 'bg-red-500/20 text-red-400' },
  COMPLETED: { label: 'Concluído', color: 'bg-blue-500/20 text-blue-400' },
  NO_SHOW: { label: 'Não compareceu', color: 'bg-gray-500/20 text-gray-400' },
}

export default function OwnerAppointments() {
  const queryClient = useQueryClient()
  const today = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000)
  .toISOString().split('T')[0]
  const [start, setStart] = useState(today)
  const [end, setEnd] = useState(today)

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['owner-appointments', start, end],
    queryFn: () => api.get(`/owner/appointments?start=${start}&end=${end}`).then(r => r.data),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/owner/appointments/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries(['owner-appointments']),
  })

  const cancelMutation = useMutation({
    mutationFn: (id) => api.delete(`/owner/appointments/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['owner-appointments']),
  })
console.log('Buscando período:', start, 'até', end)
console.log('Agendamentos recebidos:', appointments)
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Agendamentos</h1>
      </div>

      {/* Filtro de período */}
      <div className="flex gap-3 mb-6 flex-wrap">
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

      {isLoading ? (
        <div className="flex justify-center py-16">
          <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-2xl animate-spin" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <FontAwesomeIcon icon={faCalendarDays} className="text-4xl mb-3" />
          <p>Nenhum agendamento no período</p>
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
                    <p className="text-gray-500 text-xs mt-1">{a.serviceNames?.join(', ')}</p>
                    <p className="text-emerald-400 text-sm font-semibold mt-1">R$ {Number(a.totalPrice).toFixed(2)}</p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {a.status === 'CONFIRMED' && (
                      <button onClick={() => statusMutation.mutate({ id: a.id, status: 'COMPLETED' })}
                        className="flex items-center gap-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors">
                        <FontAwesomeIcon icon={faCheck} /> Concluir
                      </button>
                    )}
                    {(a.status === 'CONFIRMED' || a.status === 'PENDING') && (
                      <button onClick={() => { if(confirm('Cancelar agendamento?')) cancelMutation.mutate(a.id) }}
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
    </div>
  )
}

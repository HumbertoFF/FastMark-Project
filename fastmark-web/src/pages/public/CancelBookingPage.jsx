import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faCalendarXmark, faCheck, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import ConfirmModal from '../../components/ui/ConfirmModal'

export default function CancelBookingPage() {
  const { hash } = useParams()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { data: appointment, isLoading, isError } = useQuery({
    queryKey: ['cancel', hash],
    queryFn: () => api.get(`/booking/cancel/${hash}`).then(r => r.data),
  })

  const cancelMutation = useMutation({
    mutationFn: () => api.delete(`/booking/cancel/${hash}`),
  })

  if (isLoading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-3xl animate-spin" />
    </div>
  )

  if (isError) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center">
        <FontAwesomeIcon icon={faTriangleExclamation} className="text-yellow-400 text-4xl mb-4" />
        <p className="text-white font-semibold">Agendamento não encontrado</p>
        <p className="text-gray-400 text-sm mt-1">O link pode ter expirado ou já foi cancelado</p>
      </div>
    </div>
  )

  if (cancelMutation.isSuccess) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <FontAwesomeIcon icon={faCheck} className="text-white text-2xl" />
        </div>
        <p className="text-white font-semibold text-lg">Agendamento cancelado</p>
        <p className="text-gray-400 text-sm mt-1">Seu agendamento foi cancelado com sucesso</p>
      </div>
    </div>
  )

  const isCancelled = appointment?.status === 'CANCELLED'
  const isCompleted = appointment?.status === 'COMPLETED'

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <FontAwesomeIcon icon={faCalendarXmark} className="text-red-400 text-2xl" />
          </div>
          <h1 className="text-xl font-bold text-white">Cancelar agendamento</h1>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-4">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Cliente</span>
              <span className="text-white font-medium">{appointment?.clientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Data</span>
              <span className="text-white">
                {new Date(appointment?.appointmentDate + 'T00:00:00').toLocaleDateString('pt-BR')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Horário</span>
              <span className="text-white">{appointment?.appointmentTime?.slice(0,5)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Serviços</span>
              <span className="text-white text-right">{appointment?.services?.join(', ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total</span>
              <span className="text-emerald-400 font-semibold">R$ {Number(appointment?.totalPrice).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Status</span>
              <span className={`font-medium ${isCancelled ? 'text-red-400' : isCompleted ? 'text-blue-400' : 'text-emerald-400'}`}>
                {isCancelled ? 'Cancelado' : isCompleted ? 'Concluído' : 'Confirmado'}
              </span>
            </div>
          </div>
        </div>

        {!isCancelled && !isCompleted && (
          <>
            <p className="text-gray-500 text-xs text-center mb-4">
              Ao cancelar, o horário ficará disponível para outros clientes
            </p>
            <button
              onClick={() => setConfirmOpen(true)}
              disabled={cancelMutation.isPending}
              className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-xl py-3 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {cancelMutation.isPending
                ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                : 'Cancelar agendamento'}
            </button>
            {cancelMutation.isError && (
              <p className="text-red-400 text-xs text-center mt-3">
                {cancelMutation.error?.response?.data?.error || 'Erro ao cancelar'}
              </p>
            )}
          </>
        )}
        {(isCancelled || isCompleted) && (
          <p className="text-gray-500 text-sm text-center">
            Este agendamento não pode ser cancelado pois já está {isCancelled ? 'cancelado' : 'concluído'}.
          </p>
        )}
      </div>

      <ConfirmModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirmar cancelamento?"
        description="Ao cancelar, o horário ficará disponível para outros clientes. Esta ação não pode ser desfeita."
        confirmLabel="Sim, cancelar"
        cancelLabel="Voltar"
        variant="danger"
        loading={cancelMutation.isPending}
        onConfirm={() => cancelMutation.mutate()}
      />
    </div>
  )
}

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faPen, faToggleOn, faToggleOff, faTrash, faSpinner } from '@fortawesome/free-solid-svg-icons'
import ConfirmModal from '../../components/ui/ConfirmModal'

function ServiceModal({ service, onClose, onSave }) {
  const [form, setForm] = useState(service || { name: '', description: '', price: '', durationMin: 30, displayOrder: 0 })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    await onSave({ ...form, price: parseFloat(form.price), durationMin: parseInt(form.durationMin) })
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-white font-semibold text-lg mb-5">
          {service ? 'Editar Serviço' : 'Novo Serviço'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Nome *</label>
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Descrição</label>
            <input
              value={form.description || ''}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Preço (R$) *</label>
              <input
                required type="number" step="0.01" min="0"
                value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Duração (min) *</label>
              <input
                required type="number" min="5"
                value={form.durationMin}
                onChange={e => setForm({ ...form, durationMin: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2">
              {loading ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function OwnerServices() {
  const queryClient = useQueryClient()
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null) // id do serviço a deletar

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['owner-services'],
    queryFn: () => api.get('/owner/services').then(r => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (form) => modal?.id
      ? api.put(`/owner/services/${modal.id}`, form)
      : api.post('/owner/services', form),
    onSuccess: () => { queryClient.invalidateQueries(['owner-services']); setModal(null) },
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/owner/services/${id}/toggle`),
    onSuccess: () => queryClient.invalidateQueries(['owner-services']),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/owner/services/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['owner-services']); setDeleteTarget(null) },
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-2xl animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Serviços</h1>
          <p className="text-gray-400 text-sm mt-1">{services.length} serviço(s) cadastrado(s)</p>
        </div>
        <button onClick={() => setModal({})}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors">
          <FontAwesomeIcon icon={faPlus} />
          Novo serviço
        </button>
      </div>

      <div className="space-y-3">
        {services.map(service => (
          <div key={service.id} className={`bg-gray-900 border rounded-xl p-4 flex items-center justify-between gap-4 ${service.active ? 'border-gray-800' : 'border-gray-800 opacity-60'}`}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-white font-medium text-sm">{service.name}</p>
                {!service.active && <span className="text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded">Inativo</span>}
              </div>
              {service.description && <p className="text-gray-500 text-xs mt-0.5 truncate">{service.description}</p>}
              <div className="flex gap-4 mt-2">
                <span className="text-emerald-400 text-sm font-semibold">R$ {Number(service.price).toFixed(2)}</span>
                <span className="text-gray-500 text-xs">{service.durationMin} min</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setModal(service)}
                className="w-8 h-8 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                <FontAwesomeIcon icon={faPen} className="text-xs" />
              </button>
              <button onClick={() => toggleMutation.mutate(service.id)}
                className="w-8 h-8 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors">
                <FontAwesomeIcon icon={service.active ? faToggleOn : faToggleOff}
                  className={service.active ? 'text-indigo-400' : 'text-gray-500'} />
              </button>
              <button onClick={() => setDeleteTarget(service.id)}
                className="w-8 h-8 bg-gray-800 hover:bg-red-900/50 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-400 transition-colors">
                <FontAwesomeIcon icon={faTrash} className="text-xs" />
              </button>
            </div>
          </div>
        ))}

        {services.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg mb-2">Nenhum serviço cadastrado</p>
            <p className="text-sm">Clique em "Novo serviço" para começar</p>
          </div>
        )}
      </div>

      {modal !== null && (
        <ServiceModal
          service={modal?.id ? modal : null}
          onClose={() => setModal(null)}
          onSave={(form) => saveMutation.mutateAsync(form)}
        />
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}
        title="Remover serviço?"
        description="O serviço será removido permanentemente. Agendamentos existentes não são afetados."
        confirmLabel="Remover"
        variant="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleteTarget)}
      />
    </div>
  )
}

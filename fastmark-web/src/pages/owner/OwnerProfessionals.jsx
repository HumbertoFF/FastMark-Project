import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faPen, faToggleOn, faToggleOff, faTrash, faSpinner, faUser } from '@fortawesome/free-solid-svg-icons'
import ConfirmModal from '../../components/ui/ConfirmModal'

function ProfessionalModal({ professional, onClose, onSave }) {
  const [form, setForm] = useState(professional || { name: '', bio: '', photoUrl: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    await onSave(form)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-white font-semibold text-lg mb-5">
          {professional ? 'Editar Profissional' : 'Novo Profissional'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Nome *</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Bio</label>
            <textarea value={form.bio || ''} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">URL da foto</label>
            <input value={form.photoUrl || ''} onChange={e => setForm({ ...form, photoUrl: e.target.value })}
              placeholder="https://..."
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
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

export default function OwnerProfessionals() {
  const queryClient = useQueryClient()
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: professionals = [], isLoading } = useQuery({
    queryKey: ['owner-professionals'],
    queryFn: () => api.get('/owner/professionals').then(r => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (form) => modal?.id ? api.put(`/owner/professionals/${modal.id}`, form) : api.post('/owner/professionals', form),
    onSuccess: () => { queryClient.invalidateQueries(['owner-professionals']); setModal(null) },
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/owner/professionals/${id}/toggle`),
    onSuccess: () => queryClient.invalidateQueries(['owner-professionals']),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/owner/professionals/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['owner-professionals']); setDeleteTarget(null) },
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
          <h1 className="text-2xl font-bold text-white">Profissionais</h1>
          <p className="text-gray-400 text-sm mt-1">{professionals.length} profissional(is) cadastrado(s)</p>
        </div>
        <button onClick={() => setModal({})}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors">
          <FontAwesomeIcon icon={faPlus} /> Novo profissional
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {professionals.map(p => (
          <div key={p.id} className={`bg-gray-900 border border-gray-800 rounded-xl p-4 ${!p.active && 'opacity-60'}`}>
            <div className="flex items-center gap-3 mb-3">
              {p.photoUrl ? (
                <img src={p.photoUrl} alt={p.name} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center">
                  <FontAwesomeIcon icon={faUser} className="text-gray-500" />
                </div>
              )}
              <div>
                <p className="text-white font-medium">{p.name}</p>
                {!p.active && <span className="text-xs text-gray-500">Inativo</span>}
              </div>
            </div>
            {p.bio && <p className="text-gray-400 text-xs mb-3 line-clamp-2">{p.bio}</p>}
            <div className="flex gap-2">
              <button onClick={() => setModal(p)}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg py-1.5 text-xs font-medium transition-colors flex items-center justify-center gap-1.5">
                <FontAwesomeIcon icon={faPen} /> Editar
              </button>
              <button onClick={() => toggleMutation.mutate(p.id)}
                className="w-9 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors">
                <FontAwesomeIcon icon={p.active ? faToggleOn : faToggleOff}
                  className={p.active ? 'text-indigo-400' : 'text-gray-500'} />
              </button>
              <button onClick={() => setDeleteTarget(p.id)}
                className="w-9 bg-gray-800 hover:bg-red-900/50 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-400 transition-colors">
                <FontAwesomeIcon icon={faTrash} className="text-xs" />
              </button>
            </div>
          </div>
        ))}
        {professionals.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-500">
            <p>Nenhum profissional cadastrado</p>
          </div>
        )}
      </div>

      {modal !== null && (
        <ProfessionalModal
          professional={modal?.id ? modal : null}
          onClose={() => setModal(null)}
          onSave={(form) => saveMutation.mutateAsync(form)}
        />
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}
        title="Remover profissional?"
        description="O profissional será removido permanentemente. Agendamentos existentes não são afetados."
        confirmLabel="Remover"
        variant="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleteTarget)}
      />
    </div>
  )
}

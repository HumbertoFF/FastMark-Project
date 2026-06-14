import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faSpinner, faToggleOn, faToggleOff, faPen } from '@fortawesome/free-solid-svg-icons'

function TenantModal({ onClose, onSave }) {
  const [step, setStep] = useState(1)
  const [tenantId, setTenantId] = useState(null)
  const [form, setForm] = useState({ slug: '', name: '', whatsappNumber: '', city: '', slotDurationMin: 30 })
  const [owner, setOwner] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleTenant = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/admin/tenants', form)
      setTenantId(data.id)
      setStep(2)
    } catch (err) {
      alert(err.response?.data?.error || 'Erro ao criar estabelecimento')
    } finally { setLoading(false) }
  }

  const handleOwner = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post(`/admin/tenants/${tenantId}/owner`, owner)
      onSave()
    } catch (err) {
      alert(err.response?.data?.error || 'Erro ao criar usuário')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md">
        <div className="flex items-center gap-2 mb-5">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-400'}`}>1</div>
          <div className="flex-1 h-px bg-gray-700" />
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-400'}`}>2</div>
        </div>

        {step === 1 ? (
          <>
            <h2 className="text-white font-semibold text-lg mb-5">Novo Estabelecimento</h2>
            <form onSubmit={handleTenant} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Slug (URL) *</label>
                <input required value={form.slug} onChange={e => setForm({...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
                  placeholder="joao-studio"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <p className="text-gray-500 text-xs mt-1">fastmark.app/{form.slug || 'slug'}</p>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Nome *</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">WhatsApp</label>
                  <input value={form.whatsappNumber} onChange={e => setForm({...form, whatsappNumber: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Cidade</label>
                  <input value={form.city} onChange={e => setForm({...form, city: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors">Cancelar</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2">
                  {loading ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : 'Próximo →'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <h2 className="text-white font-semibold text-lg mb-5">Criar Usuário Dono</h2>
            <form onSubmit={handleOwner} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Nome *</label>
                <input required value={owner.name} onChange={e => setOwner({...owner, name: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Email *</label>
                <input required type="email" value={owner.email} onChange={e => setOwner({...owner, email: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Senha *</label>
                <input required type="password" value={owner.password} onChange={e => setOwner({...owner, password: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors">Cancelar</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2">
                  {loading ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : 'Criar'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

export default function AdminTenants() {
  const queryClient = useQueryClient()
  const [modal, setModal] = useState(false)

  const { data: tenants = [], isLoading } = useQuery({
    queryKey: ['admin-tenants'],
    queryFn: () => api.get('/admin/tenants').then(r => r.data),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }) => api.put(`/admin/tenants/${id}`, { active: !active }),
    onSuccess: () => queryClient.invalidateQueries(['admin-tenants']),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-violet-400 text-2xl animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Estabelecimentos</h1>
          <p className="text-gray-400 text-sm mt-1">{tenants.length} cliente(s) cadastrado(s)</p>
        </div>
        <button onClick={() => setModal(true)}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors">
          <FontAwesomeIcon icon={faPlus} /> Novo cliente
        </button>
      </div>

      <div className="space-y-3">
        {tenants.map(t => (
          <div key={t.id} className={`bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between gap-4 ${!t.active && 'opacity-60'}`}>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-white font-medium">{t.name}</p>
                {!t.active && <span className="text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded">Inativo</span>}
              </div>
              <p className="text-gray-500 text-xs mt-0.5">/{t.slug} · {t.city || 'Sem cidade'}</p>
            </div>
            <div className="flex items-center gap-1">
              <Link to={`/admin/tenants/${t.id}/edit`} title="Editar"
                className="w-9 h-9 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-violet-400 transition-colors flex items-center justify-center">
                <FontAwesomeIcon icon={faPen} className="text-sm" />
              </Link>
              <button onClick={() => toggleMutation.mutate({ id: t.id, active: t.active })}
                title={t.active ? 'Desativar' : 'Ativar'}
                className="w-9 h-9 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center">
                <FontAwesomeIcon icon={t.active ? faToggleOn : faToggleOff}
                  className={t.active ? 'text-violet-400 text-xl' : 'text-gray-600 text-xl'} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <TenantModal
          onClose={() => setModal(false)}
          onSave={() => { queryClient.invalidateQueries(['admin-tenants']); setModal(false) }}
        />
      )}
    </div>
  )
}

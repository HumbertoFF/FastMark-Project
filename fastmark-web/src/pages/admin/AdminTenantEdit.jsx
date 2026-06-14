import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSpinner, faSave, faArrowLeft, faToggleOn, faToggleOff
} from '@fortawesome/free-solid-svg-icons'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'

export default function AdminTenantEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)

  const { data: tenant, isLoading } = useQuery({
    queryKey: ['admin-tenant', id],
    queryFn: () => api.get(`/admin/tenants/${id}`).then(r => r.data),
  })

  // detalhes via owner/settings nao vao funcionar pro admin direto, mas o admin tenant retorna o essencial
  // Para horarios, usamos um endpoint owner ou consideramos via tenant. Aqui vamos só puxar os dados essenciais.

  const { data: themes = [] } = useQuery({
    queryKey: ['themes-all-active'],
    queryFn: () => api.get('/admin/themes').then(r => r.data).catch(() => []),
  })

  const { data: users = [] } = useQuery({
    queryKey: ['tenant-users', id],
    queryFn: () => api.get(`/admin/users/tenant/${id}`).then(r => r.data),
  })

  useEffect(() => {
    if (tenant) {
      setForm({
        name: tenant.name || '',
        logoUrl: tenant.logoUrl || '',
        whatsappNumber: tenant.whatsappNumber || '',
        address: tenant.address || '',
        city: tenant.city || '',
        slotDurationMin: tenant.slotDurationMin || 30,
        multiProfessional: tenant.multiProfessional || false,
        themeId: tenant.themeId || '',
        active: tenant.active,
      })
    }
  }, [tenant])

  const mutation = useMutation({
    mutationFn: (body) => api.put(`/admin/tenants/${id}`, body),
    onSuccess: () => {
      setSaved(true)
      setError(null)
      setTimeout(() => setSaved(false), 3000)
      queryClient.invalidateQueries(['admin-tenants'])
      queryClient.invalidateQueries(['admin-tenant', id])
    },
    onError: (err) => setError(err.response?.data?.error || 'Erro ao salvar'),
  })

  if (isLoading || !form) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-violet-400 text-2xl animate-spin" />
    </div>
  )

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => navigate('/admin')}
          className="w-9 h-9 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors flex items-center justify-center">
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Editar Estabelecimento</h1>
          <p className="text-gray-400 text-sm mt-0.5">/{tenant.slug}</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Dados básicos */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Dados do estabelecimento</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Nome *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Logo (URL)</label>
              <input value={form.logoUrl} onChange={e => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="https://..."
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 block mb-1">
                  <FontAwesomeIcon icon={faWhatsapp} className="text-green-400 mr-1" /> WhatsApp
                </label>
                <input value={form.whatsappNumber} onChange={e => setForm({ ...form, whatsappNumber: e.target.value })}
                  placeholder="(DD) 9XXXX-XXXX"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Cidade</label>
                <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Endereço</label>
              <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Duração do slot (min)</label>
                <input type="number" min="5" value={form.slotDurationMin}
                  onChange={e => setForm({ ...form, slotDurationMin: parseInt(e.target.value) || 30 })}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" checked={form.multiProfessional}
                    onChange={e => setForm({ ...form, multiProfessional: e.target.checked })}
                    className="accent-violet-500 w-4 h-4" />
                  Multi-profissional
                </label>
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Tema</label>
              <select value={form.themeId} onChange={e => setForm({ ...form, themeId: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="">— Padrão —</option>
                {themes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="pt-2 border-t border-gray-800">
              <label className="flex items-center gap-3 text-sm text-gray-300 cursor-pointer">
                <FontAwesomeIcon icon={form.active ? faToggleOn : faToggleOff}
                  className={`text-2xl ${form.active ? 'text-violet-400' : 'text-gray-600'}`}
                  onClick={() => setForm({ ...form, active: !form.active })} />
                Estabelecimento {form.active ? 'ativo' : 'inativo'}
              </label>
            </div>
          </div>
        </div>

        {/* Usuários vinculados */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Usuários do estabelecimento</h2>
            <Link to="/admin/users" className="text-violet-400 text-xs hover:text-violet-300">
              Gerenciar todos →
            </Link>
          </div>
          {users.length === 0 ? (
            <p className="text-gray-500 text-sm">Nenhum usuário vinculado.</p>
          ) : (
            <div className="space-y-2">
              {users.map(u => (
                <div key={u.id} className={`flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2 ${!u.active && 'opacity-60'}`}>
                  <div className="min-w-0">
                    <p className="text-white text-sm truncate">{u.name}</p>
                    <p className="text-gray-500 text-xs truncate">{u.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded ${u.active ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-400'}`}>
                    {u.active ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="flex gap-3">
          <button onClick={() => navigate('/admin')}
            className="bg-gray-800 hover:bg-gray-700 text-white rounded-lg px-6 py-3 text-sm font-medium transition-colors">
            Cancelar
          </button>
          <button onClick={() => mutation.mutate(form)} disabled={mutation.isPending}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg px-6 py-3 text-sm font-medium transition-colors">
            {mutation.isPending ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : <FontAwesomeIcon icon={faSave} />}
            {saved ? 'Salvo!' : 'Salvar alterações'}
          </button>
        </div>
      </div>
    </div>
  )
}

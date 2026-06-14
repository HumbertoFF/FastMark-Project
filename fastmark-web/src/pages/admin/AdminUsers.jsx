import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSpinner, faToggleOn, faToggleOff, faUser, faShield, faPen, faKey,
  faPaperPlane, faTrash, faXmark, faCopy, faCheck
} from '@fortawesome/free-solid-svg-icons'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'

function EditUserModal({ user, tenants, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    role: user.role,
    tenantId: user.tenantId || '',
    active: user.active,
  })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      await api.put(`/admin/users/${user.id}`, {
        name: form.name,
        email: form.email,
        role: form.role,
        tenantId: form.tenantId || null,
        active: form.active,
      })
      onSaved()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-lg">Editar Usuário</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Nome *</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Email *</label>
            <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Função</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="OWNER">OWNER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Status</label>
              <select value={form.active ? '1' : '0'} onChange={e => setForm({ ...form, active: e.target.value === '1' })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="1">Ativo</option>
                <option value="0">Inativo</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Estabelecimento</label>
            <select value={form.tenantId} onChange={e => setForm({ ...form, tenantId: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
              <option value="">-- Nenhum (admin global) --</option>
              {tenants.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            {form.role === 'OWNER' && !form.tenantId && (
              <p className="text-amber-400 text-xs mt-1">OWNER precisa de um estabelecimento.</p>
            )}
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2">
              {saving ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function PasswordModal({ user, onClose, onSaved }) {
  const [pwd, setPwd] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (pwd !== confirm) { setError('As senhas não coincidem'); return }
    setError(null); setSaving(true)
    try {
      await api.patch(`/admin/users/${user.id}/password`, { newPassword: pwd })
      onSaved()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao alterar senha')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-lg">Alterar Senha</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <p className="text-gray-400 text-sm mb-4">Definir nova senha para <span className="text-white">{user.name}</span></p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Nova senha *</label>
            <input required type="password" minLength="6" value={pwd} onChange={e => setPwd(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Confirmar senha *</label>
            <input required type="password" minLength="6" value={confirm} onChange={e => setConfirm(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2">
              {saving ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ResetLinkModal({ user, onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(null)

  const generate = async () => {
    setLoading(true); setError(null)
    try {
      const res = await api.post(`/admin/users/${user.id}/password-reset-link`)
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao gerar link')
    } finally {
      setLoading(false)
    }
  }

  const copy = async () => {
    const text = data.resetUrl
    let ok = false
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); ok = true } catch { /* fallback */ }
    }
    if (!ok) {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.top = '0'; ta.style.left = '0'; ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.focus(); ta.select()
      try { ok = document.execCommand('copy') } catch { ok = false }
      document.body.removeChild(ta)
    }
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } else {
      window.prompt('Copie o link manualmente (Ctrl+C):', text)
    }
  }

  const selectAll = (e) => {
    const range = document.createRange()
    range.selectNodeContents(e.currentTarget)
    const sel = window.getSelection()
    sel.removeAllRanges(); sel.addRange(range)
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-lg">Link de Redefinição</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <p className="text-gray-400 text-sm mb-4">
          Gere um link expirável para <span className="text-white">{user.name}</span> redefinir a própria senha.
        </p>

        {!data ? (
          <>
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <button onClick={generate} disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2">
              {loading ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : <><FontAwesomeIcon icon={faKey} /> Gerar link</>}
            </button>
          </>
        ) : (
          <div className="space-y-4">
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Link (válido por {data.ttlHours}h)</p>
              <div className="flex items-center gap-2">
                <code onClick={selectAll}
                  className="flex-1 text-violet-300 text-xs break-all cursor-text select-all">
                  {data.resetUrl}
                </code>
                <button onClick={copy}
                  className={`p-2 rounded-lg transition-colors ${copied ? 'bg-green-600/20 text-green-400' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}
                  title="Copiar link">
                  <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                </button>
              </div>
              {copied && <p className="text-green-400 text-xs mt-2">Link copiado!</p>}
            </div>

            {data.whatsappLink ? (
              <a href={data.whatsappLink} target="_blank" rel="noopener noreferrer"
                className="w-full bg-green-600 hover:bg-green-500 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2">
                <FontAwesomeIcon icon={faWhatsapp} /> Enviar pelo WhatsApp ({data.whatsappNumber})
              </a>
            ) : (
              <p className="text-amber-400 text-xs text-center">
                O estabelecimento não tem WhatsApp cadastrado. Copie o link e envie manualmente.
              </p>
            )}

            <button onClick={onClose}
              className="w-full bg-gray-800 hover:bg-gray-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors">
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function CreateUserModal({ tenants, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'OWNER', tenantId: '',
  })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(null); setSaving(true)
    try {
      await api.post('/admin/users', { ...form, tenantId: form.tenantId || null })
      onSaved()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao criar usuário')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-lg">Novo Usuário</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Nome *</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Email *</label>
            <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Senha *</label>
            <input required type="password" minLength="6" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Função</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="OWNER">OWNER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Estabelecimento</label>
              <select value={form.tenantId} onChange={e => setForm({ ...form, tenantId: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="">-- Nenhum --</option>
                {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white rounded-lg py-2.5 text-sm font-medium transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-medium transition-colors flex items-center justify-center gap-2">
              {saving ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminUsers() {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(null)
  const [changingPwd, setChangingPwd] = useState(null)
  const [resetLink, setResetLink] = useState(null)
  const [creating, setCreating] = useState(false)

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/admin/users').then(r => r.data),
  })
  const { data: tenants = [] } = useQuery({
    queryKey: ['admin-tenants'],
    queryFn: () => api.get('/admin/tenants').then(r => r.data),
  })
  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/admin/users/${id}/toggle`),
    onSuccess: () => queryClient.invalidateQueries(['admin-users']),
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['admin-users']),
    onError: (err) => alert(err.response?.data?.error || 'Erro ao remover'),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-violet-400 text-2xl animate-spin" />
    </div>
  )

  const handleDelete = (u) => {
    if (confirm(`Remover o usuário ${u.name}? Esta ação não pode ser desfeita.`)) {
      deleteMutation.mutate(u.id)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Usuários</h1>
          <p className="text-gray-400 text-sm mt-1">{users.length} usuário(s)</p>
        </div>
        <button onClick={() => setCreating(true)}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors">
          + Novo usuario
        </button>
      </div>

      <div className="space-y-3">
        {users.map(u => (
          <div key={u.id} className={`bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4 ${!u.active && 'opacity-60'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${u.role === 'ADMIN' ? 'bg-violet-600/20' : 'bg-indigo-600/20'}`}>
              <FontAwesomeIcon icon={u.role === 'ADMIN' ? faShield : faUser}
                className={u.role === 'ADMIN' ? 'text-violet-400' : 'text-indigo-400'} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-white font-medium text-sm">{u.name}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-violet-500/20 text-violet-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                  {u.role}
                </span>
                {!u.active && <span className="text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded">Inativo</span>}
              </div>
              <p className="text-gray-500 text-xs mt-0.5 truncate">{u.email}</p>
              {u.tenantName && <p className="text-gray-600 text-xs">{u.tenantName}</p>}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setResetLink(u)} title="Enviar link de senha"
                className="w-8 h-8 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-green-400 transition-colors flex items-center justify-center">
                <FontAwesomeIcon icon={faPaperPlane} className="text-sm" />
              </button>
              <button onClick={() => setChangingPwd(u)} title="Alterar senha"
                className="w-8 h-8 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-amber-400 transition-colors flex items-center justify-center">
                <FontAwesomeIcon icon={faKey} className="text-sm" />
              </button>
              <button onClick={() => setEditing(u)} title="Editar"
                className="w-8 h-8 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-violet-400 transition-colors flex items-center justify-center">
                <FontAwesomeIcon icon={faPen} className="text-sm" />
              </button>
              {!(u.role === 'ADMIN' && !u.tenantId) && (
                <button onClick={() => toggleMutation.mutate(u.id)} title={u.active ? 'Desativar' : 'Ativar'}
                  className="w-8 h-8 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center">
                  <FontAwesomeIcon icon={u.active ? faToggleOn : faToggleOff}
                    className={`text-lg ${u.active ? 'text-violet-400' : 'text-gray-600'}`} />
                </button>
              )}
              {!(u.role === 'ADMIN' && !u.tenantId) && (
                <button onClick={() => handleDelete(u)} title="Remover"
                  className="w-8 h-8 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-red-400 transition-colors flex items-center justify-center">
                  <FontAwesomeIcon icon={faTrash} className="text-sm" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <EditUserModal user={editing} tenants={tenants}
          onClose={() => setEditing(null)}
          onSaved={() => { queryClient.invalidateQueries(['admin-users']); setEditing(null) }} />
      )}
      {changingPwd && (
        <PasswordModal user={changingPwd}
          onClose={() => setChangingPwd(null)}
          onSaved={() => setChangingPwd(null)} />
      )}
      {resetLink && (
        <ResetLinkModal user={resetLink} onClose={() => setResetLink(null)} />
      )}
      {creating && (
        <CreateUserModal tenants={tenants}
          onClose={() => setCreating(false)}
          onSaved={() => { queryClient.invalidateQueries(['admin-users']); setCreating(false) }} />
      )}
    </div>
  )
}

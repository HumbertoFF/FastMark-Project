import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faSave, faUserShield, faKey } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../../contexts/AuthContext'

export default function AdminProfile() {
  const queryClient = useQueryClient()
  const { user: authUser } = useAuth()
  const [form, setForm] = useState({ name: '', email: '' })
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [savedProfile, setSavedProfile] = useState(false)
  const [savedPwd, setSavedPwd] = useState(false)
  const [errorProfile, setErrorProfile] = useState(null)
  const [errorPwd, setErrorPwd] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => api.get('/me').then(r => r.data),
  })

  useEffect(() => {
    if (data) setForm({ name: data.name || '', email: data.email || '' })
  }, [data])

  const profileMutation = useMutation({
    mutationFn: (body) => api.put('/me', body),
    onSuccess: (res) => {
      setSavedProfile(true)
      setErrorProfile(null)
      setTimeout(() => setSavedProfile(false), 3000)
      queryClient.invalidateQueries(['me'])
      // Atualiza nome no localStorage para refletir no sidebar
      if (authUser) {
        const updated = { ...authUser, name: res.data.name }
        localStorage.setItem('fastmark_user', JSON.stringify(updated))
      }
    },
    onError: (err) => setErrorProfile(err.response?.data?.error || 'Erro ao salvar'),
  })

  const pwdMutation = useMutation({
    mutationFn: (body) => api.put('/me/password', body),
    onSuccess: () => {
      setSavedPwd(true)
      setErrorPwd(null)
      setPwd({ currentPassword: '', newPassword: '', confirm: '' })
      setTimeout(() => setSavedPwd(false), 3000)
    },
    onError: (err) => setErrorPwd(err.response?.data?.error || 'Erro ao alterar senha'),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-violet-400 text-2xl animate-spin" />
    </div>
  )

  const submitPwd = (e) => {
    e.preventDefault()
    if (pwd.newPassword !== pwd.confirm) {
      setErrorPwd('As senhas novas não coincidem')
      return
    }
    pwdMutation.mutate({
      currentPassword: pwd.currentPassword,
      newPassword: pwd.newPassword,
    })
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-violet-600/20 flex items-center justify-center">
          <FontAwesomeIcon icon={faUserShield} className="text-violet-400 text-xl" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Meu Perfil</h1>
          <p className="text-gray-400 text-sm mt-0.5">Edite seus dados e senha</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Dados */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Dados pessoais</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Nome</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            {errorProfile && <p className="text-red-400 text-sm">{errorProfile}</p>}
            <button onClick={() => profileMutation.mutate(form)} disabled={profileMutation.isPending}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg px-6 py-2.5 text-sm font-medium transition-colors">
              {profileMutation.isPending
                ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                : <FontAwesomeIcon icon={faSave} />}
              {savedProfile ? 'Salvo!' : 'Salvar dados'}
            </button>
          </div>
        </div>

        {/* Senha */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faKey} className="text-amber-400" /> Alterar senha
          </h2>
          <form onSubmit={submitPwd} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Senha atual *</label>
              <input required type="password" value={pwd.currentPassword}
                onChange={e => setPwd({ ...pwd, currentPassword: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Nova senha *</label>
                <input required type="password" minLength="6" value={pwd.newPassword}
                  onChange={e => setPwd({ ...pwd, newPassword: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Confirmar *</label>
                <input required type="password" minLength="6" value={pwd.confirm}
                  onChange={e => setPwd({ ...pwd, confirm: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
            </div>
            {errorPwd && <p className="text-red-400 text-sm">{errorPwd}</p>}
            <button type="submit" disabled={pwdMutation.isPending}
              className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white rounded-lg px-6 py-2.5 text-sm font-medium transition-colors">
              {pwdMutation.isPending
                ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                : <FontAwesomeIcon icon={faKey} />}
              {savedPwd ? 'Senha alterada!' : 'Alterar senha'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

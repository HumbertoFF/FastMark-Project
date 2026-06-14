import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBolt, faLock, faSpinner, faCheck, faXmark } from '@fortawesome/free-solid-svg-icons'

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const navigate = useNavigate()

  const [status, setStatus] = useState('validating') // validating | invalid | ready | submitting | done
  const [tokenInfo, setTokenInfo] = useState(null)
  const [pwd, setPwd] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!token) {
      setStatus('invalid')
      setError('Link inválido — token ausente.')
      return
    }
    api.post('/auth/password-reset/validate', { token })
      .then(r => {
        setTokenInfo(r.data)
        setStatus('ready')
      })
      .catch(err => {
        setStatus('invalid')
        setError(err.response?.data?.error || 'Link inválido ou expirado.')
      })
  }, [token])

  const submit = async (e) => {
    e.preventDefault()
    if (pwd !== confirm) {
      setError('As senhas não coincidem.')
      return
    }
    if (pwd.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    setError(null)
    setStatus('submitting')
    try {
      await api.post('/auth/password-reset/confirm', { token, newPassword: pwd })
      setStatus('done')
      setTimeout(() => navigate('/login'), 2500)
    } catch (err) {
      setError(err.response?.data?.error || 'Não foi possível alterar a senha.')
      setStatus('ready')
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-600 rounded-2xl mb-4 shadow-lg shadow-violet-500/30">
            <FontAwesomeIcon icon={faBolt} className="text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">FASTMARK</h1>
          <p className="text-gray-400 mt-1 text-sm">Redefinição de senha</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
          {status === 'validating' && (
            <div className="text-center py-8">
              <FontAwesomeIcon icon={faSpinner} className="text-violet-400 text-3xl animate-spin" />
              <p className="text-gray-400 text-sm mt-4">Validando link...</p>
            </div>
          )}

          {status === 'invalid' && (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-red-500/20 rounded-full mb-3">
                <FontAwesomeIcon icon={faXmark} className="text-red-400 text-2xl" />
              </div>
              <h2 className="text-white font-semibold text-lg mb-2">Link inválido</h2>
              <p className="text-gray-400 text-sm mb-6">{error}</p>
              <Link to="/login"
                className="inline-block bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-6 py-2.5 text-sm font-medium transition-colors">
                Voltar para login
              </Link>
            </div>
          )}

          {status === 'done' && (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-green-500/20 rounded-full mb-3">
                <FontAwesomeIcon icon={faCheck} className="text-green-400 text-2xl" />
              </div>
              <h2 className="text-white font-semibold text-lg mb-2">Senha redefinida!</h2>
              <p className="text-gray-400 text-sm">Redirecionando para o login...</p>
            </div>
          )}

          {(status === 'ready' || status === 'submitting') && tokenInfo && (
            <>
              <h2 className="text-xl font-semibold text-white mb-2">Olá, {tokenInfo.name}</h2>
              <p className="text-gray-400 text-sm mb-6">Defina sua nova senha abaixo.</p>

              <form onSubmit={submit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nova senha</label>
                  <div className="relative">
                    <FontAwesomeIcon icon={faLock}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                    <input type="password" required minLength="6" value={pwd}
                      onChange={e => setPwd(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Confirmar senha</label>
                  <div className="relative">
                    <FontAwesomeIcon icon={faLock}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                    <input type="password" required minLength="6" value={confirm}
                      onChange={e => setConfirm(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition" />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
                    {error}
                  </div>
                )}

                <button type="submit" disabled={status === 'submitting'}
                  className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold rounded-lg py-3 text-sm transition-colors flex items-center justify-center gap-2">
                  {status === 'submitting' ? (
                    <><FontAwesomeIcon icon={faSpinner} className="animate-spin" /> Salvando...</>
                  ) : 'Redefinir senha'}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          FASTMARK © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  )
}

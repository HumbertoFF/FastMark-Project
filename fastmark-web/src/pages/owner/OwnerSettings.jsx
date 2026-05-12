import { useState, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faSave } from '@fortawesome/free-solid-svg-icons'
import { useTheme } from '../../contexts/ThemeContext'


const DAYS = [
  { key: 'MON', label: 'Segunda' },
  { key: 'TUE', label: 'Terça' },
  { key: 'WED', label: 'Quarta' },
  { key: 'THU', label: 'Quinta' },
  { key: 'FRI', label: 'Sexta' },
  { key: 'SAT', label: 'Sábado' },
  { key: 'SUN', label: 'Domingo' },
]

export default function OwnerSettings() {
  const [form, setForm] = useState(null)
  const [selectedThemeId, setSelectedThemeId] = useState(null)
  const [saved, setSaved] = useState(false)
  const { setTheme } = useTheme()
  const { data, isLoading } = useQuery({
    queryKey: ['owner-settings'],
    queryFn: () => api.get('/owner/settings').then(r => r.data),
  })

  const { data: themes = [] } = useQuery({
    queryKey: ['themes-available'],
    queryFn: () => api.get('/owner/settings/themes').then(r => r.data),
  })

  useEffect(() => {
    if (data) {
      setForm(data)
      setSelectedThemeId(data.themeId || null)
    }
  }, [data])

  const mutation = useMutation({
    mutationFn: (body) => api.put('/owner/settings', body),
    onSuccess: (res) => {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
      // Atualiza o tema em tempo real
      const t = res.data
      if (t.themePrimaryColor) {
        setTheme({
          primaryColor: t.themePrimaryColor,
          accentColor: t.themeAccentColor,
          bgColor: t.themeBgColor,
          textColor: t.themeTextColor,
        })
      }
    },
  })

  if (isLoading || !form) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-2xl animate-spin" />
    </div>
  )

  const updateHours = (dayKey, field, value) => {
    setForm(f => ({ ...f, businessHours: { ...f.businessHours, [dayKey]: { ...f.businessHours[dayKey], [field]: value } } }))
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Configurações</h1>
        <p className="text-gray-400 text-sm mt-1">Personalize seu estabelecimento</p>
      </div>

      <div className="space-y-6">
        {/* Dados básicos */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Dados do estabelecimento</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Nome</label>
              <input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">WhatsApp</label>
              <input value={form.whatsappNumber || ''} onChange={e => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="(DD) 9XXXX-XXXX"
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Cidade</label>
                <input value={form.city || ''} onChange={e => setForm({ ...form, city: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Intervalo entre slots (min)</label>
                <input type="number" min="5" value={form.slotDurationMin || 30}
                  onChange={e => setForm({ ...form, slotDurationMin: parseInt(e.target.value) })}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
          </div>
        </div>
        {/* Temas */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Tema visual</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {themes.map(t => (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedThemeId(t.id)
                  setForm(f => ({ ...f, themeId: t.id }))
                }}
                className="rounded-xl overflow-hidden border-2 transition-all"
                style={{
                  borderColor: selectedThemeId === t.id ? t.accentColor : 'transparent',
                }}
              >
                {/* Preview */}
                <div className="h-14 relative" style={{ backgroundColor: t.bgColor }}>
                  <div className="absolute inset-0 flex items-center px-3 gap-2">
                    <div className="w-6 h-6 rounded-md" style={{ backgroundColor: t.primaryColor }} />
                    <div className="flex-1">
                      <div className="h-1.5 rounded mb-1 w-3/4" style={{ backgroundColor: t.textColor, opacity: 0.8 }} />
                      <div className="h-1 rounded w-1/2" style={{ backgroundColor: t.textColor, opacity: 0.4 }} />
                    </div>
                    <div className="w-8 h-4 rounded-full" style={{ backgroundColor: t.accentColor }} />
                  </div>
                </div>
                {/* Label */}
                <div className="px-2 py-1.5 bg-gray-800 text-left">
                  <p className="text-white text-xs font-medium truncate">{t.name}</p>
                  {selectedThemeId === t.id && (
                    <p className="text-xs mt-0.5" style={{ color: t.accentColor }}>✓ Selecionado</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
        {/* Horários */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Horários de funcionamento</h2>
          <div className="space-y-3">
            {DAYS.map(({ key, label }) => {
              const hours = form.businessHours?.[key] || { open: '08:00', close: '18:00', enabled: false }
              return (
                <div key={key} className="flex items-center gap-3">
                  <div className="w-24 flex items-center gap-2">
                    <input type="checkbox" checked={hours.enabled}
                      onChange={e => updateHours(key, 'enabled', e.target.checked)}
                      className="accent-indigo-500 w-4 h-4" />
                    <span className={`text-sm ${hours.enabled ? 'text-white' : 'text-gray-500'}`}>{label}</span>
                  </div>
                  {hours.enabled && (
                    <div className="flex items-center gap-2 flex-1">
                      <input type="time" value={hours.open}
                        onChange={e => updateHours(key, 'open', e.target.value)}
                        className="bg-gray-800 border border-gray-700 text-white rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      <span className="text-gray-500 text-sm">às</span>
                      <input type="time" value={hours.close}
                        onChange={e => updateHours(key, 'close', e.target.value)}
                        className="bg-gray-800 border border-gray-700 text-white rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Salvar */}
        <button onClick={() => mutation.mutate(form)} disabled={mutation.isPending}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg px-6 py-3 text-sm font-medium transition-colors">
          {mutation.isPending
            ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
            : <FontAwesomeIcon icon={faSave} />}
          {saved ? 'Salvo!' : 'Salvar configurações'}
        </button>
      </div>
    </div>
  )
}

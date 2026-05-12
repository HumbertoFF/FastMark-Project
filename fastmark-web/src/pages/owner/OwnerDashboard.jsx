import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCalendarCheck, faCalendarXmark, faCircleCheck,
  faDollarSign, faSpinner, faLink, faCheck,
} from '@fortawesome/free-solid-svg-icons'

function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-400">{label}</span>
        <div className={`w-9 h-9 ${color} rounded-lg flex items-center justify-center`}>
          <FontAwesomeIcon icon={icon} className="text-white text-sm" />
        </div>
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  )
}

function CopyLinkCard({ slug }) {
  const [copied, setCopied] = useState(false)
  const bookingUrl = `${window.location.origin}/${slug}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // fallback para navegadores sem Clipboard API
      const el = document.createElement('input')
      el.value = bookingUrl
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <FontAwesomeIcon icon={faLink} className="text-indigo-400 text-sm" />
        <h2 className="text-white font-semibold text-sm">Link de agendamento</h2>
      </div>
      <p className="text-gray-500 text-xs mb-3">
        Compartilhe este link com seus clientes pelo WhatsApp ou redes sociais.
      </p>
      <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
        <span className="text-gray-300 text-xs flex-1 truncate font-mono">{bookingUrl}</span>
        <button
          onClick={handleCopy}
          className={`shrink-0 flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
            copied
              ? 'bg-emerald-600/20 text-emerald-400'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          <FontAwesomeIcon icon={copied ? faCheck : faLink} />
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
      </div>
    </div>
  )
}

export default function OwnerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-today'],
    queryFn: () => api.get('/owner/reports/dashboard/today').then(r => r.data),
    refetchInterval: 60000,
  })

  const { data: settings } = useQuery({
    queryKey: ['owner-settings'],
    queryFn: () => api.get('/owner/settings').then(r => r.data),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-2xl animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={faCalendarCheck}  label="Total do dia"      value={data?.total ?? 0}          color="bg-indigo-600"  />
        <StatCard icon={faCircleCheck}    label="Confirmados"       value={data?.confirmed ?? 0}      color="bg-emerald-600" />
        <StatCard icon={faCalendarXmark}  label="Cancelados"        value={data?.cancelled ?? 0}      color="bg-red-600"     />
        <StatCard icon={faDollarSign}     label="Receita estimada"  value={`R$ ${Number(data?.estimatedRevenue ?? 0).toFixed(2)}`} color="bg-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {settings?.slug && <CopyLinkCard slug={settings.slug} />}

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-white font-semibold text-sm mb-3">Acesso rápido</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <a href="/owner/appointments" className="bg-gray-800 hover:bg-gray-700 rounded-lg p-3 transition-colors">
              <p className="text-white font-medium text-xs">Agendamentos</p>
              <p className="text-gray-400 text-xs mt-0.5">Gerenciar hoje</p>
            </a>
            <a href="/owner/services" className="bg-gray-800 hover:bg-gray-700 rounded-lg p-3 transition-colors">
              <p className="text-white font-medium text-xs">Serviços</p>
              <p className="text-gray-400 text-xs mt-0.5">Preços e duração</p>
            </a>
            <a href="/owner/reports" className="bg-gray-800 hover:bg-gray-700 rounded-lg p-3 transition-colors">
              <p className="text-white font-medium text-xs">Relatórios</p>
              <p className="text-gray-400 text-xs mt-0.5">Receita do mês</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

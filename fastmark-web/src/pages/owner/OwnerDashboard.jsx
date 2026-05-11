import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCalendarCheck, faCalendarXmark, faCircleCheck,
  faDollarSign, faSpinner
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

export default function OwnerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-today'],
    queryFn: () => api.get('/owner/reports/dashboard/today').then(r => r.data),
    refetchInterval: 60000,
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={faCalendarCheck}
          label="Total do dia"
          value={data?.total ?? 0}
          color="bg-indigo-600"
        />
        <StatCard
          icon={faCircleCheck}
          label="Confirmados"
          value={data?.confirmed ?? 0}
          color="bg-emerald-600"
        />
        <StatCard
          icon={faCalendarXmark}
          label="Cancelados"
          value={data?.cancelled ?? 0}
          color="bg-red-600"
        />
        <StatCard
          icon={faDollarSign}
          label="Receita estimada"
          value={`R$ ${Number(data?.estimatedRevenue ?? 0).toFixed(2)}`}
          color="bg-amber-600"
        />
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-white font-semibold mb-4">Acesso rápido</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a href="/owner/appointments" className="bg-gray-800 hover:bg-gray-700 rounded-lg p-4 transition-colors">
            <p className="text-white font-medium text-sm">Ver agendamentos</p>
            <p className="text-gray-400 text-xs mt-1">Gerencie os agendamentos de hoje</p>
          </a>
          <a href="/owner/services" className="bg-gray-800 hover:bg-gray-700 rounded-lg p-4 transition-colors">
            <p className="text-white font-medium text-sm">Gerenciar serviços</p>
            <p className="text-gray-400 text-xs mt-1">Preços e duração dos serviços</p>
          </a>
          <a href="/owner/reports" className="bg-gray-800 hover:bg-gray-700 rounded-lg p-4 transition-colors">
            <p className="text-white font-medium text-sm">Ver relatórios</p>
            <p className="text-gray-400 text-xs mt-1">Receita e métricas do mês</p>
          </a>
        </div>
      </div>
    </div>
  )
}

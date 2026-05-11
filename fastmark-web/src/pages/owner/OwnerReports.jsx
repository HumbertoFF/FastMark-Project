// OwnerReports.jsx
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faChartBar } from '@fortawesome/free-solid-svg-icons'

export function OwnerReports() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const { data, isLoading } = useQuery({
    queryKey: ['owner-report', year, month],
    queryFn: () => api.get(`/owner/reports/monthly?year=${year}&month=${month}`).then(r => r.data),
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Relatórios</h1>
      </div>
      <div className="flex gap-3 mb-6">
        <select value={month} onChange={e => setMonth(Number(e.target.value))}
          className="bg-gray-900 border border-gray-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          {Array.from({length: 12}, (_, i) => (
            <option key={i+1} value={i+1}>
              {new Date(2000, i).toLocaleDateString('pt-BR', {month: 'long'})}
            </option>
          ))}
        </select>
        <select value={year} onChange={e => setYear(Number(e.target.value))}
          className="bg-gray-900 border border-gray-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-16">
          <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-2xl animate-spin" />
        </div>
      ) : data && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm mb-1">Total de agendamentos</p>
            <p className="text-3xl font-bold text-white">{data.totalAppointments}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm mb-1">Receita total</p>
            <p className="text-3xl font-bold text-emerald-400">R$ {Number(data.totalRevenue).toFixed(2)}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm mb-1">Serviços mais agendados</p>
            {Object.entries(data.topServices || {}).slice(0, 3).map(([name, count]) => (
              <div key={name} className="flex justify-between text-sm mt-1">
                <span className="text-gray-300 truncate">{name}</span>
                <span className="text-indigo-400 font-medium ml-2">{count}x</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default OwnerReports

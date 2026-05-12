import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faCalendarDays, faDollarSign, faScissors } from '@fortawesome/free-solid-svg-icons'

// Gera os últimos 4 anos dinamicamente (sempre inclui o ano atual)
const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: 4 }, (_, i) => currentYear - i)

const MONTH_NAMES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
]

/** Gráfico de barras horizontal simples com CSS */
function BarChart({ data, color = '#6366f1', valueLabel = (v) => v }) {
  if (!data || data.length === 0) return (
    <p className="text-gray-500 text-sm text-center py-6">Sem dados no período</p>
  )
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="space-y-2">
      {data.map(({ label, value }) => (
        <div key={label} className="flex items-center gap-3">
          <span className="text-gray-400 text-xs w-20 shrink-0 text-right">{label}</span>
          <div className="flex-1 bg-gray-800 rounded-full h-5 overflow-hidden">
            <div
              className="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-500"
              style={{
                width: `${Math.max((value / max) * 100, 4)}%`,
                backgroundColor: color,
                minWidth: value > 0 ? '2rem' : '0',
              }}
            >
              <span className="text-white text-xs font-semibold">{valueLabel(value)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Formata data "2024-05-03" → "03/05" */
function shortDate(dateStr) {
  const [, , d, m] = dateStr.match(/(\d{4})-(\d{2})-(\d{2})/) || []
  return m && d ? `${d}/${m}` : dateStr
}

export function OwnerReports() {
  const now = new Date()
  const [year, setYear]   = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const { data, isLoading } = useQuery({
    queryKey: ['owner-report', year, month],
    queryFn: () => api.get(`/owner/reports/monthly?year=${year}&month=${month}`).then(r => r.data),
  })

  // Prepara dados para o gráfico de agendamentos por dia
  const byDayChartData = data
    ? Object.entries(data.byDay || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, count]) => ({ label: shortDate(date), value: count }))
    : []

  // Prepara dados para o gráfico de top serviços
  const topServicesChartData = data
    ? Object.entries(data.topServices || {})
        .map(([name, count]) => ({ label: name, value: count }))
    : []

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Relatórios</h1>
        <p className="text-gray-400 text-sm mt-1">Visão mensal do seu estabelecimento</p>
      </div>

      {/* Seletor de período */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <select
          value={month}
          onChange={e => setMonth(Number(e.target.value))}
          className="bg-gray-900 border border-gray-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {MONTH_NAMES.map((name, i) => (
            <option key={i+1} value={i+1}>{name}</option>
          ))}
        </select>
        <select
          value={year}
          onChange={e => setYear(Number(e.target.value))}
          className="bg-gray-900 border border-gray-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-2xl animate-spin" />
        </div>
      ) : data ? (
        <div className="space-y-5">
          {/* Cards de resumo */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-indigo-600/20 rounded-lg flex items-center justify-center shrink-0">
                <FontAwesomeIcon icon={faCalendarDays} className="text-indigo-400" />
              </div>
              <div>
                <p className="text-gray-400 text-xs mb-0.5">Total de agendamentos</p>
                <p className="text-3xl font-bold text-white">{data.totalAppointments}</p>
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-center gap-4">
              <div className="w-10 h-10 bg-emerald-600/20 rounded-lg flex items-center justify-center shrink-0">
                <FontAwesomeIcon icon={faDollarSign} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-gray-400 text-xs mb-0.5">Receita no período</p>
                <p className="text-2xl font-bold text-emerald-400">
                  R$ {Number(data.totalRevenue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-gray-400 text-xs mb-2">Agendamentos por status</p>
              <div className="space-y-1.5">
                {Object.entries(data.byStatus || {}).map(([status, count]) => {
                  const colors = {
                    CONFIRMED: 'text-emerald-400', COMPLETED: 'text-blue-400',
                    CANCELLED: 'text-red-400',     NO_SHOW: 'text-gray-400',
                    PENDING:   'text-yellow-400',
                  }
                  const labels = {
                    CONFIRMED: 'Confirmados', COMPLETED: 'Concluídos',
                    CANCELLED: 'Cancelados',  NO_SHOW: 'Não compareceu',
                    PENDING:   'Pendentes',
                  }
                  return (
                    <div key={status} className="flex justify-between text-sm">
                      <span className="text-gray-400">{labels[status] || status}</span>
                      <span className={`font-semibold ${colors[status] || 'text-white'}`}>{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Gráfico de agendamentos por dia */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h2 className="text-white font-semibold mb-1">Agendamentos por dia</h2>
            <p className="text-gray-500 text-xs mb-5">
              {MONTH_NAMES[month - 1]} {year}
            </p>
            <BarChart
              data={byDayChartData}
              color="#6366f1"
              valueLabel={(v) => v}
            />
          </div>

          {/* Gráfico top serviços */}
          {topServicesChartData.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-1">
                <FontAwesomeIcon icon={faScissors} className="text-indigo-400 text-sm" />
                <h2 className="text-white font-semibold">Serviços mais agendados</h2>
              </div>
              <p className="text-gray-500 text-xs mb-5">Top {topServicesChartData.length} do mês</p>
              <BarChart
                data={topServicesChartData}
                color="#10b981"
                valueLabel={(v) => `${v}x`}
              />
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}

export default OwnerReports

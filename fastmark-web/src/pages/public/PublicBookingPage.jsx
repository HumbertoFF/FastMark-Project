import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSpinner, faCheck, faChevronLeft, faChevronRight,
  faClock, faScissors, faUser, faDollarSign, faCalendarDays,
  faUserTie, faNotesMedical
} from '@fortawesome/free-solid-svg-icons'

const WEEK_DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MONTHS_PT = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
]

function MiniCalendar({ value, onChange, primaryColor, accentColor, textColor }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [viewYear, setViewYear]   = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const selected = value ? new Date(value + 'T00:00:00') : null

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  // Impede navegar para meses anteriores ao atual
  const canGoPrev = viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth())

  // Gera os dias da grade (incluindo espaços vazios do início)
  const firstDay = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const handleDay = (day) => {
    const date = new Date(viewYear, viewMonth, day)
    date.setHours(0, 0, 0, 0)
    if (date < today) return
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    onChange(iso)
  }

  return (
    <div className="rounded-2xl overflow-hidden border"
      style={{ backgroundColor: primaryColor + '15', borderColor: primaryColor + '30' }}>

      {/* Header mês/ano */}
      <div className="flex items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: primaryColor + '30' }}>
        <button onClick={prevMonth} disabled={!canGoPrev}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-opacity disabled:opacity-20"
          style={{ backgroundColor: primaryColor + '30', color: textColor }}>
          <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
        </button>
        <span className="font-semibold text-sm" style={{ color: textColor }}>
          {MONTHS_PT[viewMonth]} {viewYear}
        </span>
        <button onClick={nextMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
          style={{ backgroundColor: primaryColor + '30', color: textColor }}>
          <FontAwesomeIcon icon={faChevronRight} className="text-xs" />
        </button>
      </div>

      {/* Dias da semana */}
      <div className="grid grid-cols-7 px-2 pt-2">
        {WEEK_DAYS.map(d => (
          <div key={d} className="text-center text-xs font-medium py-1 opacity-50"
            style={{ color: textColor }}>{d}</div>
        ))}
      </div>

      {/* Grade de dias */}
      <div className="grid grid-cols-7 gap-0.5 px-2 pb-3">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />

          const cellDate = new Date(viewYear, viewMonth, day)
          cellDate.setHours(0, 0, 0, 0)
          const isPast     = cellDate < today
          const isToday    = cellDate.getTime() === today.getTime()
          const isSelected = selected && cellDate.getTime() === selected.getTime()

          return (
            <button
              key={day}
              onClick={() => handleDay(day)}
              disabled={isPast}
              className="aspect-square rounded-lg text-sm font-medium transition-all disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center"
              style={{
                backgroundColor: isSelected
                  ? accentColor
                  : isToday
                  ? primaryColor + '50'
                  : 'transparent',
                color: isSelected ? '#fff' : textColor,
                outline: isToday && !isSelected ? `1.5px solid ${accentColor}` : 'none',
              }}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const STEPS = ['Serviços', 'Profissional', 'Data & Horário', 'Seus dados', 'Confirmação']

// Formata telefone para exibição: "11999999999" → "(11) 99999-9999"
function formatPhone(raw) {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 11) {
    return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0,2)}) ${digits.slice(2,6)}-${digits.slice(6)}`
  }
  return raw
}

// Aceita somente dígitos e limita a 13 caracteres
function handlePhoneInput(value, setter, stateKey, state) {
  const digits = value.replace(/\D/g, '').slice(0, 13)
  setter({ ...state, [stateKey]: digits })
}

function isValidPhone(phone) {
  return /^\d{10,13}$/.test(phone)
}

function StepIndicator({ current }) {
  return (
    <div className="flex items-center justify-center gap-1 mb-8">
      {STEPS.map((label, i) => (
        <div key={i} className="flex items-center gap-1">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i < current ? 'bg-emerald-500 text-white' : i === current ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-500'}`}>
            {i < current ? <FontAwesomeIcon icon={faCheck} /> : i + 1}
          </div>
          {i < STEPS.length - 1 && <div className={`w-6 h-px ${i < current ? 'bg-emerald-500' : 'bg-gray-700'}`} />}
        </div>
      ))}
    </div>
  )
}

export default function PublicBookingPage() {
  const { slug } = useParams()
  const [step, setStep] = useState(0)
  const [selectedServices, setSelectedServices] = useState([])
  const [selectedProfessional, setSelectedProfessional] = useState(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState(null)
  const [client, setClient] = useState({ clientName: '', clientPhone: '', notes: '' })
  const [booked, setBooked] = useState(null)

  const { data: establishment, isLoading } = useQuery({
    queryKey: ['public', slug],
    queryFn: () => api.get(`/public/${slug}`).then(r => r.data),
  })

  const serviceIds = selectedServices.map(s => s.id)

  const { data: availability, isLoading: loadingSlots } = useQuery({
    queryKey: ['availability', slug, selectedDate, selectedProfessional?.id, serviceIds.join(',')],
    queryFn: () => api.get(`/public/${slug}/availability`, {
      params: { date: selectedDate, professionalId: selectedProfessional?.id, serviceIds }
    }).then(r => r.data),
    enabled: !!selectedDate && !!selectedProfessional && selectedServices.length > 0,
  })

  const bookMutation = useMutation({
    mutationFn: (body) => api.post(`/public/${slug}/appointments`, body),
    onSuccess: (res) => setBooked(res.data),
  })

  const toggleService = (service) => {
    setSelectedServices(prev =>
      prev.find(s => s.id === service.id)
        ? prev.filter(s => s.id !== service.id)
        : [...prev, service]
    )
    setSelectedTime(null)
  }

  const totalPrice = selectedServices.reduce((sum, s) => sum + Number(s.price), 0)
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMin, 0)

  const handleBook = () => {
    bookMutation.mutate({
      clientName: client.clientName,
      clientPhone: client.clientPhone,
      appointmentDate: selectedDate,
      appointmentTime: selectedTime,
      professionalId: selectedProfessional.id,
      serviceIds,
      notes: client.notes || undefined,
    })
  }

  const theme = establishment?.theme || {}
  const primaryColor = theme.primaryColor || '#4f46e5'
  const accentColor = theme.accentColor || '#6366f1'
  const bgColor = theme.bgColor || '#030712'
  const textColor = theme.textColor || '#ffffff'

  if (isLoading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-3xl animate-spin" />
    </div>
  )

  if (!establishment) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
      Estabelecimento não encontrado
    </div>
  )

  if (booked) return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: bgColor }}>
      <div className="text-center max-w-sm w-full">
        <div className="w-20 h-20 rounded-full bg-emerald-500 flex items-center justify-center mx-auto mb-6">
          <FontAwesomeIcon icon={faCheck} className="text-white text-3xl" />
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: textColor }}>Agendado!</h2>
        <p className="mb-6" style={{ color: textColor, opacity: 0.7 }}>
          {new Date(booked.appointmentDate + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })} às {booked.appointmentTime?.slice(0,5)}
        </p>
        <div className="rounded-2xl p-5 mb-6 text-left" style={{ backgroundColor: primaryColor + '30', border: `1px solid ${primaryColor}50` }}>
          <p style={{ color: textColor }} className="font-medium mb-3">Resumo do agendamento</p>
          <div className="space-y-2 text-sm" style={{ color: textColor, opacity: 0.8 }}>
            <p className="flex items-center gap-2">
              <FontAwesomeIcon icon={faUser} className="w-4" />
              {booked.clientName}
            </p>
            <p className="flex items-center gap-2">
              <FontAwesomeIcon icon={faScissors} className="w-4" />
              {booked.services?.join(', ')}
            </p>
            <p className="flex items-center gap-2">
              <FontAwesomeIcon icon={faUserTie} className="w-4" />
              {booked.professionalName}
            </p>
            <p className="flex items-center gap-2">
              <FontAwesomeIcon icon={faDollarSign} className="w-4" />
              R$ {Number(booked.totalPrice).toFixed(2)}
            </p>
          </div>
        </div>
        <p className="text-xs opacity-50" style={{ color: textColor }}>
          Para cancelar, use o link enviado pelo WhatsApp
        </p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: bgColor }}>
      {/* Header */}
      <div className="py-8 px-4 text-center" style={{ backgroundColor: primaryColor }}>
        {establishment.logoUrl && (
          <img src={establishment.logoUrl} alt={establishment.name} className="w-16 h-16 rounded-full mx-auto mb-3 object-cover" />
        )}
        <h1 className="text-2xl font-bold text-white">{establishment.name}</h1>
        {establishment.city && <p className="text-white/70 text-sm mt-1">{establishment.city}</p>}
      </div>

      <div className="max-w-lg mx-auto px-4 py-8">
        <StepIndicator current={step} />

        {/* Step 0 — Serviços */}
        {step === 0 && (
          <div>
            <h2 className="text-lg font-bold mb-4" style={{ color: textColor }}>Escolha os serviços</h2>
            <div className="space-y-3">
              {establishment.services?.map(service => {
                const selected = selectedServices.find(s => s.id === service.id)
                return (
                  <button key={service.id} onClick={() => toggleService(service)}
                    className="w-full rounded-xl p-4 text-left transition-all border-2"
                    style={{
                      backgroundColor: selected ? accentColor + '20' : primaryColor + '15',
                      borderColor: selected ? accentColor : 'transparent',
                    }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium" style={{ color: textColor }}>{service.name}</p>
                        {service.description && <p className="text-xs mt-0.5 opacity-60" style={{ color: textColor }}>{service.description}</p>}
                        <div className="flex gap-3 mt-2">
                          <span className="text-sm font-bold flex items-center gap-1" style={{ color: accentColor }}>
                            <FontAwesomeIcon icon={faDollarSign} className="text-xs" />
                            R$ {Number(service.price).toFixed(2)}
                          </span>
                          <span className="text-xs opacity-50 flex items-center gap-1" style={{ color: textColor }}>
                            <FontAwesomeIcon icon={faClock} /> {service.durationMin} min
                          </span>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selected ? '' : 'border-gray-600'}`}
                        style={{ borderColor: selected ? accentColor : undefined, backgroundColor: selected ? accentColor : 'transparent' }}>
                        {selected && <FontAwesomeIcon icon={faCheck} className="text-white text-xs" />}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
            {selectedServices.length > 0 && (
              <div className="mt-4 p-3 rounded-xl" style={{ backgroundColor: primaryColor + '20' }}>
                <p className="text-sm font-medium" style={{ color: textColor }}>
                  {selectedServices.length} serviço(s) · {totalDuration} min · R$ {totalPrice.toFixed(2)}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step 1 — Profissional */}
        {step === 1 && (
          <div>
            <h2 className="text-lg font-bold mb-4" style={{ color: textColor }}>Escolha o profissional</h2>
            <div className="space-y-3">
              {establishment.professionals?.map(p => (
                <button key={p.id} onClick={() => setSelectedProfessional(p)}
                  className="w-full rounded-xl p-4 text-left flex items-center gap-3 border-2 transition-all"
                  style={{
                    backgroundColor: selectedProfessional?.id === p.id ? accentColor + '20' : primaryColor + '15',
                    borderColor: selectedProfessional?.id === p.id ? accentColor : 'transparent',
                  }}>
                  {p.photoUrl ? (
                    <img src={p.photoUrl} alt={p.name} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                      <FontAwesomeIcon icon={faUserTie} className="text-white" />
                    </div>
                  )}
                  <div>
                    <p className="font-medium" style={{ color: textColor }}>{p.name}</p>
                    {p.bio && <p className="text-xs opacity-60 mt-0.5" style={{ color: textColor }}>{p.bio}</p>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2 — Data & Horário */}
        {step === 2 && (
          <div>
            <h2 className="text-lg font-bold mb-4" style={{ color: textColor }}>Escolha a data e horário</h2>
            <div className="mb-4">
              <label className="text-sm opacity-70 block mb-2" style={{ color: textColor }}>
                <FontAwesomeIcon icon={faCalendarDays} className="mr-1.5 opacity-60" />
                Data
                {selectedDate && (
                  <span className="ml-2 font-semibold opacity-90">
                    — {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                )}
              </label>
              <MiniCalendar
                value={selectedDate}
                onChange={(iso) => { setSelectedDate(iso); setSelectedTime(null) }}
                primaryColor={primaryColor}
                accentColor={accentColor}
                textColor={textColor}
              />
            </div>
            {selectedDate && (
              <div>
                <label className="text-sm opacity-70 block mb-2" style={{ color: textColor }}>Horários disponíveis</label>
                {loadingSlots ? (
                  <div className="flex justify-center py-8">
                    <FontAwesomeIcon icon={faSpinner} className="animate-spin text-xl" style={{ color: accentColor }} />
                  </div>
                ) : availability?.availableSlots?.length === 0 ? (
                  <p className="text-center py-8 opacity-50 text-sm" style={{ color: textColor }}>
                    Nenhum horário disponível nessa data
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {availability?.availableSlots?.map(slot => (
                      <button key={slot} onClick={() => setSelectedTime(slot.slice(0, 5))}
                        className="rounded-xl py-2.5 text-sm font-medium transition-all border"
                        style={{
                          backgroundColor: selectedTime === slot.slice(0, 5) ? accentColor : primaryColor + '20',
                          borderColor: selectedTime === slot.slice(0, 5) ? accentColor : 'transparent',
                          color: textColor,
                        }}>
                        {slot.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 3 — Dados do cliente */}
        {step === 3 && (
          <div>
            <h2 className="text-lg font-bold mb-4" style={{ color: textColor }}>Seus dados</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm opacity-70 block mb-2" style={{ color: textColor }}>Nome completo *</label>
                <input
                  value={client.clientName}
                  onChange={e => setClient({ ...client, clientName: e.target.value })}
                  placeholder="Seu nome completo"
                  className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none border"
                  style={{ backgroundColor: primaryColor + '20', borderColor: primaryColor + '40', color: textColor }}
                />
              </div>
              <div>
                <label className="text-sm opacity-70 block mb-2" style={{ color: textColor }}>WhatsApp *</label>
                <input
                  value={client.clientPhone}
                  onChange={e => handlePhoneInput(e.target.value, setClient, 'clientPhone', client)}
                  placeholder="(DD) 9XXXX-XXXX"
                  inputMode="numeric"
                  maxLength={13}
                  className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none border"
                  style={{
                    backgroundColor: primaryColor + '20',
                    borderColor: client.clientPhone && !isValidPhone(client.clientPhone)
                      ? '#ef4444'
                      : primaryColor + '40',
                    color: textColor,
                  }}
                />
                {client.clientPhone && !isValidPhone(client.clientPhone) && (
                  <p className="text-red-400 text-xs mt-1">Informe somente dígitos (10 a 13 números)</p>
                )}
              </div>
              <div>
                <label className="text-sm opacity-70 block mb-2" style={{ color: textColor }}>
                  <FontAwesomeIcon icon={faNotesMedical} className="mr-1 opacity-60" />
                  Observações (opcional)
                </label>
                <textarea
                  value={client.notes}
                  onChange={e => setClient({ ...client, notes: e.target.value })}
                  placeholder="Algum detalhe para o profissional saber antes do atendimento?"
                  rows={3}
                  className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none border resize-none"
                  style={{ backgroundColor: primaryColor + '20', borderColor: primaryColor + '40', color: textColor }}
                />
              </div>
            </div>

            {/* Resumo */}
            <div className="mt-6 p-4 rounded-xl space-y-2" style={{ backgroundColor: primaryColor + '20' }}>
              <p className="font-medium text-sm" style={{ color: textColor }}>Resumo</p>
              <p className="text-xs opacity-70 flex items-center gap-2" style={{ color: textColor }}>
                <FontAwesomeIcon icon={faScissors} className="w-4" />
                {selectedServices.map(s => s.name).join(', ')}
              </p>
              <p className="text-xs opacity-70 flex items-center gap-2" style={{ color: textColor }}>
                <FontAwesomeIcon icon={faUserTie} className="w-4" />
                {selectedProfessional?.name}
              </p>
              <p className="text-xs opacity-70 flex items-center gap-2" style={{ color: textColor }}>
                <FontAwesomeIcon icon={faCalendarDays} className="w-4" />
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR')} às {selectedTime}
              </p>
              <p className="text-sm font-bold flex items-center gap-2" style={{ color: accentColor }}>
                <FontAwesomeIcon icon={faDollarSign} className="w-4" />
                R$ {totalPrice.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button
              onClick={() => {
                // Pula o step 1 se for single-professional
                const skipProfStep = !establishment?.multiProfessional && establishment?.professionals?.length === 1
                setStep(s => (s === 2 && skipProfStep) ? 0 : s - 1)
              }}
              disabled={bookMutation.isPending}
              className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-colors disabled:opacity-40"
              style={{ backgroundColor: primaryColor + '20', color: textColor }}>
              <FontAwesomeIcon icon={faChevronLeft} /> Voltar
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={() => {
                const isSinglePro = establishment?.multiProfessional === false &&
                  establishment?.professionals?.length === 1
                if (step === 0 && isSinglePro) {
                  // Seleciona o profissional de forma síncrona antes de avançar
                  // para que a query de disponibilidade dispare corretamente no step 2
                  if (!selectedProfessional) {
                    setSelectedProfessional(establishment.professionals[0])
                  }
                  setStep(2)
                } else {
                  setStep(s => s + 1)
                }
              }}
              disabled={
                bookMutation.isPending ||
                (step === 0 && selectedServices.length === 0) ||
                (step === 1 && !selectedProfessional) ||
                (step === 2 && (!selectedDate || !selectedTime))
              }
              className="flex-1 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40 flex items-center justify-center gap-2"
              style={{ backgroundColor: accentColor, color: '#fff' }}>
              Continuar <FontAwesomeIcon icon={faChevronRight} />
            </button>
          ) : (
            <button
              onClick={handleBook}
              disabled={
                !client.clientName ||
                !isValidPhone(client.clientPhone) ||
                bookMutation.isPending
              }
              className="flex-1 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40 flex items-center justify-center gap-2"
              style={{ backgroundColor: accentColor, color: '#fff' }}>
              {bookMutation.isPending
                ? <><FontAwesomeIcon icon={faSpinner} className="animate-spin" /> Confirmando...</>
                : <><FontAwesomeIcon icon={faCheck} /> Confirmar agendamento</>}
            </button>
          )}
        </div>

        {/* Overlay de loading durante o booking */}
        {bookMutation.isPending && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center pointer-events-none">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl px-8 py-6 flex flex-col items-center gap-3 shadow-2xl">
              <FontAwesomeIcon icon={faSpinner} className="text-indigo-400 text-2xl animate-spin" />
              <p className="text-white text-sm font-medium">Confirmando agendamento...</p>
            </div>
          </div>
        )}
        {bookMutation.isError && (
          <p className="text-red-400 text-sm text-center mt-3">
            {bookMutation.error?.response?.data?.error || 'Erro ao agendar. Tente novamente.'}
          </p>
        )}
      </div>
    </div>
  )
}

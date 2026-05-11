import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../../services/api'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner, faCheck, faChevronLeft, faChevronRight, faClock, faScissors, faUser } from '@fortawesome/free-solid-svg-icons'

const STEPS = ['Serviços', 'Profissional', 'Data & Horário', 'Seus dados', 'Confirmação']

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
  const [client, setClient] = useState({ clientName: '', clientPhone: '' })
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
            <p>👤 {booked.clientName}</p>
            <p>✂️ {booked.services?.join(', ')}</p>
            <p>💰 R$ {Number(booked.totalPrice).toFixed(2)}</p>
            <p>👨‍💼 {booked.professionalName}</p>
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
                          <span className="text-sm font-bold" style={{ color: accentColor }}>R$ {Number(service.price).toFixed(2)}</span>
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
                      <FontAwesomeIcon icon={faUser} className="text-white" />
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
              <label className="text-sm opacity-70 block mb-2" style={{ color: textColor }}>Data</label>
              <input type="date" value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => { setSelectedDate(e.target.value); setSelectedTime(null) }}
                className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none border"
                style={{ backgroundColor: primaryColor + '20', borderColor: primaryColor + '40', color: textColor }} />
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
                <input value={client.clientName} onChange={e => setClient({ ...client, clientName: e.target.value })}
                  placeholder="Seu nome"
                  className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none border"
                  style={{ backgroundColor: primaryColor + '20', borderColor: primaryColor + '40', color: textColor }} />
              </div>
              <div>
                <label className="text-sm opacity-70 block mb-2" style={{ color: textColor }}>WhatsApp *</label>
                <input value={client.clientPhone} onChange={e => setClient({ ...client, clientPhone: e.target.value })}
                  placeholder="84999999999"
                  className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none border"
                  style={{ backgroundColor: primaryColor + '20', borderColor: primaryColor + '40', color: textColor }} />
              </div>
            </div>

            {/* Resumo */}
            <div className="mt-6 p-4 rounded-xl space-y-2" style={{ backgroundColor: primaryColor + '20' }}>
              <p className="font-medium text-sm" style={{ color: textColor }}>Resumo</p>
              <p className="text-xs opacity-70" style={{ color: textColor }}>✂️ {selectedServices.map(s => s.name).join(', ')}</p>
              <p className="text-xs opacity-70" style={{ color: textColor }}>👨‍💼 {selectedProfessional?.name}</p>
              <p className="text-xs opacity-70" style={{ color: textColor }}>
                📅 {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR')} às {selectedTime}
              </p>
              <p className="text-sm font-bold" style={{ color: accentColor }}>💰 R$ {totalPrice.toFixed(2)}</p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-colors"
              style={{ backgroundColor: primaryColor + '20', color: textColor }}>
              <FontAwesomeIcon icon={faChevronLeft} /> Voltar
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={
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
              disabled={!client.clientName || !client.clientPhone || bookMutation.isPending}
              className="flex-1 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40 flex items-center justify-center gap-2"
              style={{ backgroundColor: accentColor, color: '#fff' }}>
              {bookMutation.isPending
                ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                : <><FontAwesomeIcon icon={faCheck} /> Confirmar agendamento</>}
            </button>
          )}
        </div>
        {bookMutation.isError && (
          <p className="text-red-400 text-sm text-center mt-3">
            {bookMutation.error?.response?.data?.error || 'Erro ao agendar. Tente novamente.'}
          </p>
        )}
      </div>
    </div>
  )
}

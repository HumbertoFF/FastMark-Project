import * as Dialog from '@radix-ui/react-dialog'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'

/**
 * Modal de confirmação reutilizável — substitui window.confirm() nativo.
 *
 * Uso:
 *   const [open, setOpen] = useState(false)
 *   <ConfirmModal
 *     open={open}
 *     onOpenChange={setOpen}
 *     title="Remover serviço?"
 *     description="Esta ação não pode ser desfeita."
 *     confirmLabel="Remover"
 *     variant="danger"
 *     onConfirm={() => deleteMutation.mutate(id)}
 *   />
 */
export default function ConfirmModal({
  open,
  onOpenChange,
  title = 'Confirmar ação',
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger', // 'danger' | 'warning'
  onConfirm,
  loading = false,
}) {
  const confirmColor = variant === 'danger'
    ? 'bg-red-600 hover:bg-red-500'
    : 'bg-amber-600 hover:bg-amber-500'

  const iconColor = variant === 'danger' ? 'text-red-400' : 'text-amber-400'
  const iconBg = variant === 'danger' ? 'bg-red-500/15' : 'bg-amber-500/15'

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-50 animate-in fade-in-0" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm px-4"
          onOpenAutoFocus={e => e.preventDefault()}
        >
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl">
            {/* Ícone */}
            <div className={`w-12 h-12 ${iconBg} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <FontAwesomeIcon icon={faTriangleExclamation} className={`${iconColor} text-xl`} />
            </div>

            {/* Título */}
            <Dialog.Title className="text-white font-semibold text-base text-center mb-2">
              {title}
            </Dialog.Title>

            {/* Descrição */}
            {description && (
              <Dialog.Description className="text-gray-400 text-sm text-center mb-6">
                {description}
              </Dialog.Description>
            )}

            {/* Ações */}
            <div className="flex gap-3">
              <Dialog.Close asChild>
                <button
                  disabled={loading}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white rounded-xl py-2.5 text-sm font-medium transition-colors"
                >
                  {cancelLabel}
                </button>
              </Dialog.Close>
              <button
                disabled={loading}
                onClick={() => {
                  onConfirm?.()
                  onOpenChange(false)
                }}
                className={`flex-1 ${confirmColor} disabled:opacity-50 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors`}
              >
                {loading ? '...' : confirmLabel}
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

import { Component } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTriangleExclamation, faRotateRight } from '@fortawesome/free-solid-svg-icons'

/**
 * ErrorBoundary — captura erros de runtime em qualquer componente filho
 * e exibe uma tela amigável ao invés de tela branca.
 *
 * Envolve <AppRoutes /> em App.jsx para cobrir toda a aplicação.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // Em produção, enviar para serviço de monitoramento (ex: Sentry)
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 bg-red-500/15 rounded-full flex items-center justify-center mx-auto mb-5">
              <FontAwesomeIcon icon={faTriangleExclamation} className="text-red-400 text-2xl" />
            </div>
            <h1 className="text-white text-xl font-bold mb-2">Algo deu errado</h1>
            <p className="text-gray-400 text-sm mb-6">
              Ocorreu um erro inesperado. Tente recarregar a página.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <pre className="text-left bg-gray-900 border border-gray-800 rounded-xl p-4 text-red-300 text-xs overflow-auto mb-6 max-h-40">
                {this.state.error.toString()}
              </pre>
            )}
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-6 py-3 text-sm font-semibold transition-colors"
            >
              <FontAwesomeIcon icon={faRotateRight} />
              Recarregar página
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

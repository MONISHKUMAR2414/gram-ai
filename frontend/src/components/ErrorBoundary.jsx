import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ui-error-boundary">
          <div className="ui-error-boundary-icon" aria-hidden="true"><AlertTriangle size={32} /></div>
          <h2>Something went wrong</h2>
          <p>An unexpected error occurred. Please try again.</p>
          <button type="button" onClick={this.handleReset}>Try again</button>
        </div>
      )
    }
    return this.props.children
  }
}
import { Component } from 'react'
import StateView from './ui/StateView.jsx'

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    const offline = typeof navigator !== 'undefined' && !navigator.onLine
    return (
      <StateView kind={offline ? 'offline' : 'error'}
        title={offline ? 'You are offline' : 'Something went wrong'}
        text={offline ? 'This screen could not be loaded. Reconnect and try again.' : 'This screen hit a problem. Your logged water is safe.'}
        action={{ label: 'Reload app', onClick: () => window.location.reload() }} />
    )
  }
}

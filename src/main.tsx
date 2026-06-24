import { StrictMode, Component } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

class ErrorBoundary extends Component<{ children: React.ReactNode }, { error: string | null }> {
  constructor(props: any) {
    super(props);
    this.state = { error: null };
  }
  componentDidCatch(error: Error) {
    console.error('App crashed:', error);
    this.setState({ error: error.message });
  }
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '40px', fontFamily: 'monospace', background: '#09090b', color: '#fafafa', minHeight: '100vh' }}>
          <h2 style={{ color: '#ef4444', marginBottom: '16px' }}>⚠ App Error</h2>
          <p style={{ color: '#a1a1aa', marginBottom: '8px' }}>Copie ce message et envoie-le :</p>
          <pre style={{ background: '#131316', padding: '16px', borderRadius: '8px', color: '#fbbf24', overflow: 'auto', whiteSpace: 'pre-wrap' }}>
            {this.state.error}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

console.log('✅ AgencyOS Pro starting...');

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
} else {
  document.body.innerHTML = '<div style="color:red;padding:40px">Erreur: élément #root introuvable dans le HTML</div>';
}

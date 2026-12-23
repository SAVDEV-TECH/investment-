import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorText: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorText: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorText: error.message || 'Unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#06110d] p-6 text-slate-100">
          <div className="max-w-lg rounded-2xl border border-rose-500/40 bg-[#0b1b15] p-6">
            <h1 className="text-lg font-bold text-rose-300">Something went wrong</h1>
            <p className="mt-2 break-words text-xs text-slate-300">{this.state.errorText}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="gold-button mt-4 rounded-xl px-4 py-2 text-xs font-bold"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

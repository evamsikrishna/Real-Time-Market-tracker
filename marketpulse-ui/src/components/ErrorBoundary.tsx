import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught runtime error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07090e] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-xl w-full rounded-2xl bg-slate-900/90 border border-rose-500/40 p-8 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4 text-rose-400">
              <AlertTriangle className="w-8 h-8 shrink-0" />
              <h2 className="text-xl font-bold">Runtime Error Occurred</h2>
            </div>
            
            <p className="text-sm text-slate-300 mb-4">
              The application encountered an unexpected error during rendering:
            </p>

            <div className="p-4 rounded-xl bg-black/60 border border-white/10 font-mono text-xs text-rose-300 overflow-x-auto mb-6">
              {this.state.error?.toString()}
            </div>

            <button
              onClick={() => {
                sessionStorage.clear();
                window.location.reload();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reset Session & Reload</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

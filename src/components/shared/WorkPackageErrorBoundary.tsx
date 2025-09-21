/**
 * Error Boundary for Work Package Operations
 * Prevents stack overflow errors from crashing the entire application
 */

import React, { Component, ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorCount: number;
}

export class WorkPackageErrorBoundary extends Component<Props, State> {
  private resetTimeoutId: NodeJS.Timeout | null = null;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: undefined,
      errorCount: 0
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
      errorCount: 0
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log the error for debugging
    console.error('🔥 [ERROR_BOUNDARY] Work Package Error Caught:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString()
    });

    // Check for stack overflow pattern
    if (error.message.includes('stack depth') || error.message.includes('call stack')) {
      console.error('🔄 [STACK_OVERFLOW] Detected infinite loop pattern');
    }

    // Update error count
    this.setState(prevState => ({
      errorCount: prevState.errorCount + 1
    }));
  }

  handleReset = () => {
    // Clear any pending timeouts
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }

    // Reset error state
    this.setState({
      hasError: false,
      error: undefined,
      errorCount: 0
    });

    // Call optional reset callback
    this.props.onReset?.();

    // Auto-reset after 5 seconds if error persists
    this.resetTimeoutId = setTimeout(() => {
      if (this.state.hasError) {
        console.warn('⚠️ [AUTO_RESET] Error boundary auto-resetting due to persistent error');
        this.handleReset();
      }
    }, 5000);
  };

  componentWillUnmount() {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
  }

  render() {
    if (this.state.hasError) {
      const { error, errorCount } = this.state;
      const { fallbackMessage } = this.props;

      return (
        <div className="p-6 max-w-md mx-auto">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Work Package Error</AlertTitle>
            <AlertDescription className="mt-2 space-y-2">
              <p>
                {fallbackMessage || 'Something went wrong while processing the work package.'}
              </p>
              {error && (
                <details className="mt-2">
                  <summary className="text-sm cursor-pointer hover:underline">
                    Technical Details
                  </summary>
                  <pre className="text-xs mt-1 p-2 bg-muted rounded overflow-auto">
                    {error.message}
                    {errorCount > 1 && (
                      <span className="block mt-1 text-destructive">
                        Error occurred {errorCount} times
                      </span>
                    )}
                  </pre>
                </details>
              )}
              <Button 
                onClick={this.handleReset}
                size="sm"
                variant="outline"
                className="mt-3"
              >
                <RefreshCw className="h-3 w-3 mr-2" />
                Try Again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      );
    }

    return this.props.children;
  }
}
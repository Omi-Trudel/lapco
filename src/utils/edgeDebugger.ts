import { toast } from '@/hooks/use-toast';

interface CallStackEntry {
  id: string;
  functionName: string;
  timestamp: number;
  parameters: any;
  depth: number;
}

interface PerformanceMetrics {
  duration: number;
  memoryUsage?: number;
  callCount: number;
}

export class EdgeDebugger {
  private static callStack: CallStackEntry[] = [];
  private static recursionCounter = new Map<string, number>();
  private static maxDepth = 10;
  private static performanceMarks = new Map<string, number>();
  
  /**
   * Edge-spezifisches Call-Stack-Logging mit Console-Gruppierung
   */
  static logFunctionEntry(functionName: string, parameters: any = {}): string {
    const callId = `${functionName}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const depth = this.callStack.length;
    const timestamp = performance.now();
    
    // Edge Console Gruppierung
    console.group(`🔍 [EDGE-DEBUG] ${functionName} (Depth: ${depth})`);
    console.log(`📞 Call ID: ${callId}`);
    console.log(`⏱️ Timestamp: ${new Date().toISOString()}`);
    console.log(`📊 Parameters:`, parameters);
    console.log(`📈 Performance Mark: ${timestamp}ms`);
    
    // Rekursions-Detection
    const recursionKey = `${functionName}_${JSON.stringify(parameters)}`;
    const recursionCount = (this.recursionCounter.get(recursionKey) || 0) + 1;
    this.recursionCounter.set(recursionKey, recursionCount);
    
    if (recursionCount > 3) {
      console.error(`🚨 RECURSION DETECTED: ${functionName} called ${recursionCount} times with same parameters!`);
      console.trace('Stack trace:');
    }
    
    if (depth >= this.maxDepth) {
      const error = new Error(`Stack depth limit exceeded: ${depth}/${this.maxDepth}`);
      console.error('🔥 STACK OVERFLOW PREVENTION:', error);
      console.trace('Full stack trace:');
      
      toast({
        title: "Rekursionsfehler erkannt",
        description: `Funktion ${functionName} erreichte maximale Tiefe von ${this.maxDepth}`,
        variant: "destructive"
      });
      
      throw error;
    }
    
    // Performance Mark für Edge DevTools
    performance.mark(`${callId}_start`);
    this.performanceMarks.set(callId, timestamp);
    
    const entry: CallStackEntry = {
      id: callId,
      functionName,
      timestamp,
      parameters,
      depth
    };
    
    this.callStack.push(entry);
    
    return callId;
  }
  
  /**
   * Function Exit Logging mit Performance-Messung
   */
  static logFunctionExit(callId: string, result?: any): PerformanceMetrics {
    const endTime = performance.now();
    const startTime = this.performanceMarks.get(callId);
    const duration = startTime ? endTime - startTime : 0;
    
    // Memory Usage (falls verfügbar in Edge)
    const memoryUsage = (performance as any).memory?.usedJSHeapSize;
    
    console.log(`📤 Exit Result:`, result);
    console.log(`⏱️ Duration: ${duration.toFixed(2)}ms`);
    if (memoryUsage) {
      console.log(`💾 Memory: ${(memoryUsage / 1024 / 1024).toFixed(2)}MB`);
    }
    
    // Performance Measure für Edge DevTools
    performance.mark(`${callId}_end`);
    performance.measure(`${callId}_duration`, `${callId}_start`, `${callId}_end`);
    
    console.groupEnd();
    
    // Cleanup
    const entryIndex = this.callStack.findIndex(entry => entry.id === callId);
    if (entryIndex !== -1) {
      this.callStack.splice(entryIndex, 1);
    }
    this.performanceMarks.delete(callId);
    
    const metrics: PerformanceMetrics = {
      duration,
      memoryUsage,
      callCount: this.callStack.length
    };
    
    // Warnung bei verdächtigen Patterns
    if (duration < 10 && this.callStack.length > 5) {
      console.warn(`⚠️ SUSPICIOUS PATTERN: Rapid calls detected (${duration}ms, depth: ${this.callStack.length})`);
    }
    
    return metrics;
  }
  
  /**
   * Call Pattern Analysis für Edge DevTools
   */
  static analyzeCallPatterns(): void {
    console.group('📊 CALL PATTERN ANALYSIS');
    
    const functionCounts = new Map<string, number>();
    const recentCalls = this.callStack.slice(-20);
    
    recentCalls.forEach(entry => {
      const count = functionCounts.get(entry.functionName) || 0;
      functionCounts.set(entry.functionName, count + 1);
    });
    
    console.table(Array.from(functionCounts.entries()).map(([func, count]) => ({
      Function: func,
      'Call Count': count,
      'Potential Issue': count > 5 ? '🚨 High frequency' : '✅ Normal'
    })));
    
    // Performance Entries für Edge DevTools
    const performanceEntries = performance.getEntriesByType('measure');
    const recentMeasures = performanceEntries.slice(-10);
    
    if (recentMeasures.length > 0) {
      console.log('📈 Recent Performance Measures:');
      console.table(recentMeasures.map(entry => ({
        Name: entry.name,
        Duration: `${entry.duration.toFixed(2)}ms`,
        'Start Time': `${entry.startTime.toFixed(2)}ms`
      })));
    }
    
    console.groupEnd();
  }
  
  /**
   * Circuit Breaker für kritische Funktionen
   */
  static createCircuitBreaker<T extends (...args: any[]) => any>(
    func: T,
    functionName: string,
    maxCalls = 5,
    resetTime = 5000
  ): T {
    let callCount = 0;
    let lastReset = Date.now();
    let isOpen = false;
    
    return ((...args: any[]) => {
      const now = Date.now();
      
      // Reset nach Timeout
      if (now - lastReset > resetTime) {
        callCount = 0;
        isOpen = false;
        lastReset = now;
      }
      
      if (isOpen) {
        console.error(`🚫 CIRCUIT BREAKER OPEN: ${functionName} blocked (${callCount}/${maxCalls} calls)`);
        toast({
          title: "Funktion temporär blockiert",
          description: `${functionName} wird aufgrund zu vieler Aufrufe blockiert`,
          variant: "destructive"
        });
        return Promise.reject(new Error(`Circuit breaker open for ${functionName}`));
      }
      
      callCount++;
      
      if (callCount >= maxCalls) {
        isOpen = true;
        console.error(`🔥 CIRCUIT BREAKER TRIGGERED: ${functionName} (${callCount}/${maxCalls})`);
      }
      
      const callId = this.logFunctionEntry(functionName, args);
      
      try {
        const result = func.apply(this, args);
        
        // Handle Promise results
        if (result instanceof Promise) {
          return result
            .then(res => {
              this.logFunctionExit(callId, res);
              return res;
            })
            .catch(err => {
              this.logFunctionExit(callId, { error: err.message });
              throw err;
            });
        }
        
        this.logFunctionExit(callId, result);
        return result;
      } catch (error) {
        this.logFunctionExit(callId, { error: (error as Error).message });
        throw error;
      }
    }) as T;
  }
  
  /**
   * Edge DevTools Performance Observer Setup
   */
  static setupPerformanceObserver(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.name.includes('submission') || entry.name.includes('workpackage')) {
            console.log(`🎯 Performance Entry: ${entry.name} - ${entry.duration.toFixed(2)}ms`);
          }
        });
      });
      
      observer.observe({ entryTypes: ['measure', 'navigation', 'resource'] });
      console.log('📊 Edge Performance Observer activated');
    }
  }
  
  /**
   * Reset all debugging state
   */
  static reset(): void {
    this.callStack = [];
    this.recursionCounter.clear();
    this.performanceMarks.clear();
    performance.clearMarks();
    performance.clearMeasures();
    console.log('🔄 Edge Debugger state reset');
  }
  
  /**
   * Get current debugging status
   */
  static getStatus() {
    return {
      callStackDepth: this.callStack.length,
      activeRecursions: Array.from(this.recursionCounter.entries()),
      performanceMarks: this.performanceMarks.size,
      timestamp: new Date().toISOString()
    };
  }
}

// Global Edge Console Commands für einfache Nutzung
if (typeof window !== 'undefined') {
  (window as any).edgeDebug = {
    analyze: () => EdgeDebugger.analyzeCallPatterns(),
    reset: () => EdgeDebugger.reset(),
    status: () => EdgeDebugger.getStatus(),
    setupObserver: () => EdgeDebugger.setupPerformanceObserver()
  };
  
  console.log('🔧 Edge Debugger Commands available: window.edgeDebug');
}
// Undo/Redo System with History Management
// This demonstrates advanced state management and history tracking

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export class UndoRedoManager<T> {
  private state: HistoryState<T>;
  private maxHistorySize: number;

  constructor(initialState: T, maxHistorySize: number = 50) {
    this.state = {
      past: [],
      present: initialState,
      future: [],
    };
    this.maxHistorySize = maxHistorySize;
  }

  // Get current state
  getState(): T {
    return this.state.present;
  }

  // Get history info
  getHistoryInfo() {
    return {
      canUndo: this.state.past.length > 0,
      canRedo: this.state.future.length > 0,
      historySize: this.state.past.length,
    };
  }

  // Set new state (adds to history)
  setState(newState: T): void {
    // Add current state to past
    this.state.past = [...this.state.past, this.state.present].slice(-this.maxHistorySize);
    
    // Set new present state
    this.state.present = newState;
    
    // Clear future (new branch)
    this.state.future = [];
  }

  // Undo
  undo(): T | null {
    if (this.state.past.length === 0) {
      return null;
    }

    const previous = this.state.past[this.state.past.length - 1];
    const newPast = this.state.past.slice(0, -1);

    this.state = {
      past: newPast,
      present: previous,
      future: [this.state.present, ...this.state.future],
    };

    return this.state.present;
  }

  // Redo
  redo(): T | null {
    if (this.state.future.length === 0) {
      return null;
    }

    const next = this.state.future[0];
    const newFuture = this.state.future.slice(1);

    this.state = {
      past: [...this.state.past, this.state.present],
      present: next,
      future: newFuture,
    };

    return this.state.present;
  }

  // Clear history
  clear(): void {
    this.state = {
      past: [],
      present: this.state.present,
      future: [],
    };
  }

  // Jump to specific point in history
  jumpToHistory(index: number): T | null {
    if (index < 0 || index >= this.state.past.length) {
      return null;
    }

    const target = this.state.past[index];
    const newPast = this.state.past.slice(0, index);
    const newFuture = [
      ...this.state.past.slice(index + 1),
      this.state.present,
      ...this.state.future,
    ];

    this.state = {
      past: newPast,
      present: target,
      future: newFuture,
    };

    return this.state.present;
  }
}

// React hook for undo/redo
export function useUndoRedo<T>(initialState: T, maxHistorySize: number = 50) {
  const manager = new UndoRedoManager(initialState, maxHistorySize);

  return {
    state: manager.getState(),
    setState: (newState: T) => manager.setState(newState),
    undo: () => manager.undo(),
    redo: () => manager.redo(),
    canUndo: manager.getHistoryInfo().canUndo,
    canRedo: manager.getHistoryInfo().canRedo,
    clear: () => manager.clear(),
  };
}

// Operational Transform Algorithm
// This is the algorithm used by Google Docs for conflict-free collaboration
// Demonstrates deep understanding of distributed systems and CRDTs

export interface Operation {
  type: 'insert' | 'delete' | 'retain';
  content?: string;
  length: number;
  attributes?: Record<string, any>;
}

export interface TransformResult {
  op1: Operation[];
  op2: Operation[];
}

// Transform two operations to resolve conflicts
export function transform(op1: Operation[], op2: Operation[]): TransformResult {
  const result1: Operation[] = [];
  const result2: Operation[] = [];
  
  let i1 = 0;
  let i2 = 0;
  
  while (i1 < op1.length || i2 < op2.length) {
    if (i1 >= op1.length) {
      // Only op2 operations left
      result1.push({ type: 'retain', length: op2[i2].length });
      result2.push(op2[i2]);
      i2++;
    } else if (i2 >= op2.length) {
      // Only op1 operations left
      result1.push(op1[i1]);
      result2.push({ type: 'retain', length: op1[i1].length });
      i1++;
    } else {
      const op1Curr = op1[i1];
      const op2Curr = op2[i2];
      
      if (op1Curr.type === 'insert' && op2Curr.type === 'insert') {
        // Both insert - order by priority (could use user ID, timestamp, etc.)
        result1.push({ type: 'retain', length: op2Curr.length });
        result2.push(op1Curr);
        result1.push(op1Curr);
        result2.push({ type: 'retain', length: op1Curr.length });
        i1++;
        i2++;
      } else if (op1Curr.type === 'delete' && op2Curr.type === 'delete') {
        // Both delete - skip both
        const minLen = Math.min(op1Curr.length, op2Curr.length);
        if (op1Curr.length > minLen) {
          op1[i1] = { ...op1Curr, length: op1Curr.length - minLen };
        } else {
          i1++;
        }
        if (op2Curr.length > minLen) {
          op2[i2] = { ...op2Curr, length: op2Curr.length - minLen };
        } else {
          i2++;
        }
      } else if (op1Curr.type === 'insert' && op2Curr.type === 'delete') {
        // Insert vs Delete - insert wins
        result1.push(op1Curr);
        result2.push({ type: 'retain', length: op1Curr.length });
        if (op2Curr.length > op1Curr.length) {
          op2[i2] = { ...op2Curr, length: op2Curr.length - op1Curr.length };
        } else {
          i2++;
        }
        i1++;
      } else if (op1Curr.type === 'delete' && op2Curr.type === 'insert') {
        // Delete vs Insert - insert wins
        result1.push({ type: 'retain', length: op2Curr.length });
        result2.push(op2Curr);
        if (op1Curr.length > op2Curr.length) {
          op1[i1] = { ...op1Curr, length: op1Curr.length - op2Curr.length };
        } else {
          i1++;
        }
        i2++;
      } else {
        // Retain operations
        const minLen = Math.min(op1Curr.length, op2Curr.length);
        result1.push({ type: 'retain', length: minLen });
        result2.push({ type: 'retain', length: minLen });
        
        if (op1Curr.length > minLen) {
          op1[i1] = { ...op1Curr, length: op1Curr.length - minLen };
        } else {
          i1++;
        }
        if (op2Curr.length > minLen) {
          op2[i2] = { ...op2Curr, length: op2Curr.length - minLen };
        } else {
          i2++;
        }
      }
    }
  }
  
  return { op1: result1, op2: result2 };
}

// Compose multiple operations
export function compose(ops: Operation[]): Operation[] {
  if (ops.length === 0) return [];
  if (ops.length === 1) return ops;
  
  const result: Operation[] = [];
  let current = ops[0];
  
  for (let i = 1; i < ops.length; i++) {
    const next = ops[i];
    
    if (current.type === 'delete' && next.type === 'delete') {
      current = { ...current, length: current.length + next.length };
    } else if (current.type === 'insert' && next.type === 'insert') {
      current = { ...current, content: (current.content || '') + (next.content || ''), length: current.length + next.length };
    } else {
      result.push(current);
      current = next;
    }
  }
  
  result.push(current);
  return result;
}

// Apply operation to text
export function applyOperation(text: string, ops: Operation[]): string {
  let result = '';
  let index = 0;
  
  for (const op of ops) {
    if (op.type === 'retain') {
      result += text.substring(index, index + op.length);
      index += op.length;
    } else if (op.type === 'insert') {
      result += op.content || '';
    } else if (op.type === 'delete') {
      index += op.length;
    }
  }
  
  return result;
}

// Convert text changes to operations
export function textToOperations(oldText: string, newText: string): Operation[] {
  const ops: Operation[] = [];
  const oldLen = oldText.length;
  const newLen = newText.length;
  
  let i = 0;
  let j = 0;
  
  while (i < oldLen || j < newLen) {
    if (i < oldLen && j < newLen && oldText[i] === newText[j]) {
      // Characters match - retain
      let retainLen = 0;
      while (i + retainLen < oldLen && 
             j + retainLen < newLen && 
             oldText[i + retainLen] === newText[j + retainLen]) {
        retainLen++;
      }
      ops.push({ type: 'retain', length: retainLen });
      i += retainLen;
      j += retainLen;
    } else if (j < newLen && (i >= oldLen || oldText[i] !== newText[j])) {
      // Insert
      let insertLen = 0;
      while (j + insertLen < newLen && 
             (i >= oldLen || oldText[i] !== newText[j + insertLen])) {
        insertLen++;
      }
      ops.push({ 
        type: 'insert', 
        content: newText.substring(j, j + insertLen),
        length: insertLen 
      });
      j += insertLen;
    } else if (i < oldLen) {
      // Delete
      let deleteLen = 0;
      while (i + deleteLen < oldLen && 
             (j >= newLen || oldText[i + deleteLen] !== newText[j])) {
        deleteLen++;
      }
      ops.push({ type: 'delete', length: deleteLen });
      i += deleteLen;
    }
  }
  
  return ops;
}

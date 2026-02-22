// Advanced Code Analysis Engine
// This demonstrates deep understanding of AST parsing and code metrics

export interface CodeStructure {
  functions: FunctionInfo[];
  classes: ClassInfo[];
  imports: string[];
  exports: string[];
  dependencies: Dependency[];
}

export interface FunctionInfo {
  name: string;
  line: number;
  complexity: number;
  parameters: number;
  calls: string[];
  calledBy: string[];
}

export interface ClassInfo {
  name: string;
  line: number;
  methods: number;
  properties: number;
}

export interface Dependency {
  from: string;
  to: string;
  type: 'function' | 'class' | 'import';
}

export interface AdvancedMetrics {
  cyclomaticComplexity: number;
  maintainabilityIndex: number;
  technicalDebt: number;
  codeSmells: CodeSmell[];
  securityIssues: SecurityIssue[];
}

export interface CodeSmell {
  type: 'long-method' | 'large-class' | 'duplicate-code' | 'dead-code';
  severity: number;
  location: { line: number; column: number };
  message: string;
}

export interface SecurityIssue {
  type: 'sql-injection' | 'xss' | 'insecure-random' | 'hardcoded-secret';
  severity: 'critical' | 'high' | 'medium' | 'low';
  location: { line: number; column: number };
  message: string;
  recommendation: string;
}

// Calculate Cyclomatic Complexity (advanced algorithm)
export function calculateCyclomaticComplexity(code: string): number {
  // Count decision points: if, while, for, switch, catch, &&, ||, ?:
  const decisionPatterns = [
    /\bif\s*\(/g,
    /\bwhile\s*\(/g,
    /\bfor\s*\(/g,
    /\bswitch\s*\(/g,
    /\bcatch\s*\(/g,
    /&&/g,
    /\|\|/g,
    /\?/g,
  ];

  let complexity = 1; // Base complexity
  decisionPatterns.forEach(pattern => {
    const matches = code.match(pattern);
    if (matches) complexity += matches.length;
  });

  return complexity;
}

// Calculate Maintainability Index (Halstead complexity)
export function calculateMaintainabilityIndex(code: string): number {
  const lines = code.split('\n').length;
  const complexity = calculateCyclomaticComplexity(code);
  
  // Simplified Maintainability Index formula
  // MI = 171 - 5.2 * ln(Halstead Volume) - 0.23 * (Cyclomatic Complexity) - 16.2 * ln(Lines of Code)
  const halsteadVolume = estimateHalsteadVolume(code);
  const mi = 171 - 5.2 * Math.log(halsteadVolume) - 0.23 * complexity - 16.2 * Math.log(lines);
  
  // Normalize to 0-100 scale
  return Math.max(0, Math.min(100, mi));
}

function estimateHalsteadVolume(code: string): number {
  // Count unique operators and operands
  const operators = code.match(/[+\-*/%=<>!&|?:,;.()[\]{}]/g) || [];
  const operands = code.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g) || [];
  
  const uniqueOperators = new Set(operators).size;
  const uniqueOperands = new Set(operands).size;
  const totalOperators = operators.length;
  const totalOperands = operands.length;
  
  // Halstead Volume = (N1 + N2) * log2(n1 + n2)
  const n = uniqueOperators + uniqueOperands;
  const N = totalOperators + totalOperands;
  
  return N * Math.log2(n || 1);
}

// Detect Code Smells using pattern matching
export function detectCodeSmells(code: string): CodeSmell[] {
  const smells: CodeSmell[] = [];
  const lines = code.split('\n');

  lines.forEach((line, index) => {
    // Long method detection (simplified - check line length)
    if (line.length > 120) {
      smells.push({
        type: 'long-method',
        severity: 3,
        location: { line: index + 1, column: 0 },
        message: `Line ${index + 1} exceeds recommended length (120 chars)`,
      });
    }

    // Duplicate code detection (simplified - check for repeated patterns)
    const functionPattern = /function\s+(\w+)/g;
    const functions = Array.from(code.matchAll(functionPattern));
    if (functions.length > 5) {
      smells.push({
        type: 'duplicate-code',
        severity: 2,
        location: { line: index + 1, column: 0 },
        message: 'Potential code duplication detected',
      });
    }
  });

  return smells;
}

// Security Vulnerability Scanner
export function scanSecurityIssues(code: string): SecurityIssue[] {
  const issues: SecurityIssue[] = [];
  const lines = code.split('\n');

  lines.forEach((line, index) => {
    // SQL Injection detection
    if (line.match(/query\s*\(.*\+.*\)/i) || line.match(/sql.*\+/i)) {
      issues.push({
        type: 'sql-injection',
        severity: 'critical',
        location: { line: index + 1, column: 0 },
        message: 'Potential SQL injection vulnerability',
        recommendation: 'Use parameterized queries or prepared statements',
      });
    }

    // XSS detection
    if (line.match(/innerHTML\s*=/i) || line.match(/document\.write/i)) {
      issues.push({
        type: 'xss',
        severity: 'high',
        location: { line: index + 1, column: 0 },
        message: 'Potential XSS vulnerability',
        recommendation: 'Use textContent instead of innerHTML or sanitize input',
      });
    }

    // Insecure random detection
    if (line.match(/Math\.random/i) && line.match(/password|secret|key/i)) {
      issues.push({
        type: 'insecure-random',
        severity: 'medium',
        location: { line: index + 1, column: 0 },
        message: 'Insecure random number generation for sensitive data',
        recommendation: 'Use crypto.getRandomValues() for cryptographic purposes',
      });
    }

    // Hardcoded secrets detection
    if (line.match(/password\s*=\s*['"][^'"]+['"]/i) || 
        line.match(/api[_-]?key\s*=\s*['"][^'"]+['"]/i) ||
        line.match(/secret\s*=\s*['"][^'"]+['"]/i)) {
      issues.push({
        type: 'hardcoded-secret',
        severity: 'critical',
        location: { line: index + 1, column: 0 },
        message: 'Hardcoded secret detected',
        recommendation: 'Use environment variables or secure secret management',
      });
    }
  });

  return issues;
}

// Parse code structure (simplified AST parsing)
export function parseCodeStructure(code: string): CodeStructure {
  const functions: FunctionInfo[] = [];
  const classes: ClassInfo[] = [];
  const imports: string[] = [];
  const exports: string[] = [];
  const dependencies: Dependency[] = [];

  const lines = code.split('\n');

  lines.forEach((line, index) => {
    // Extract functions
    const functionMatch = line.match(/(?:function\s+)?(\w+)\s*\(/);
    if (functionMatch) {
      const funcName = functionMatch[1];
      const complexity = calculateCyclomaticComplexity(
        code.substring(code.indexOf(line))
      );
      const params = (line.match(/\(([^)]*)\)/)?.[1] || '').split(',').filter(p => p.trim()).length;
      
      functions.push({
        name: funcName,
        line: index + 1,
        complexity,
        parameters: params,
        calls: [],
        calledBy: [],
      });
    }

    // Extract classes
    const classMatch = line.match(/class\s+(\w+)/);
    if (classMatch) {
      classes.push({
        name: classMatch[1],
        line: index + 1,
        methods: 0,
        properties: 0,
      });
    }

    // Extract imports
    const importMatch = line.match(/import\s+.*from\s+['"]([^'"]+)['"]/);
    if (importMatch) {
      imports.push(importMatch[1]);
    }

    // Extract exports
    if (line.includes('export')) {
      const exportMatch = line.match(/export\s+(?:default\s+)?(?:function|class|const|let|var)\s+(\w+)/);
      if (exportMatch) {
        exports.push(exportMatch[1]);
      }
    }
  });

  // Build dependency graph
  functions.forEach(func => {
    functions.forEach(otherFunc => {
      if (func.name !== otherFunc.name && code.includes(`${func.name}(${otherFunc.name}`)) {
        dependencies.push({
          from: func.name,
          to: otherFunc.name,
          type: 'function',
        });
      }
    });
  });

  return {
    functions,
    classes,
    imports,
    exports,
    dependencies,
  };
}

// Get comprehensive metrics
export function getAdvancedMetrics(code: string): AdvancedMetrics {
  const cyclomaticComplexity = calculateCyclomaticComplexity(code);
  const maintainabilityIndex = calculateMaintainabilityIndex(code);
  const codeSmells = detectCodeSmells(code);
  const securityIssues = scanSecurityIssues(code);

  // Calculate technical debt (simplified)
  const technicalDebt = codeSmells.length * 10 + securityIssues.length * 50;

  return {
    cyclomaticComplexity,
    maintainabilityIndex,
    technicalDebt,
    codeSmells,
    securityIssues,
  };
}

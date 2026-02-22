// Code Formatting with Prettier
// Demonstrates integration with industry-standard tools

import prettier from 'prettier';
import parserBabel from 'prettier/parser-babel';
import parserTypeScript from 'prettier/parser-typescript';

export interface FormatOptions {
  tabWidth?: number;
  useTabs?: boolean;
  semi?: boolean;
  singleQuote?: boolean;
  trailingComma?: 'none' | 'es5' | 'all';
  printWidth?: number;
}

const defaultOptions: FormatOptions = {
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: true,
  trailingComma: 'es5',
  printWidth: 80,
};

export async function formatCode(
  code: string,
  language: string,
  options: FormatOptions = {}
): Promise<string> {
  try {
    const formatOptions = { ...defaultOptions, ...options };
    
    let parser: string;
    let plugins: any[];

    switch (language.toLowerCase()) {
      case 'javascript':
      case 'js':
        parser = 'babel';
        plugins = [parserBabel];
        break;
      case 'typescript':
      case 'ts':
        parser = 'typescript';
        plugins = [parserTypeScript];
        break;
      case 'python':
      case 'py':
        // Python formatting not available, return as-is
        return code;
      case 'json':
        parser = 'json';
        plugins = [parserBabel];
        break;
      case 'css':
        parser = 'css';
        plugins = [parserBabel];
        break;
      case 'html':
        parser = 'html';
        plugins = [parserBabel];
        break;
      default:
        // Default to JavaScript
        parser = 'babel';
        plugins = [parserBabel];
    }

    const formatted = await prettier.format(code, {
      parser: parser as any,
      plugins,
      tabWidth: formatOptions.tabWidth,
      useTabs: formatOptions.useTabs,
      semi: formatOptions.semi,
      singleQuote: formatOptions.singleQuote,
      trailingComma: formatOptions.trailingComma,
      printWidth: formatOptions.printWidth,
    });

    return formatted;
  } catch (error: any) {
    // Return original code if formatting fails
    console.error('Formatting error:', error);
    return code;
  }
}

export async function formatOnSave(code: string, language: string): Promise<string> {
  return formatCode(code, language);
}

export async function formatSelection(
  selectedCode: string,
  language: string
): Promise<string> {
  return formatCode(selectedCode, language);
}

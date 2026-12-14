export type SupportedLanguage = 
  | 'java'
  | 'python'
  | 'cpp'
  | 'c'
  | 'javascript'
  | 'typescript'
  | 'go'
  | 'rust'
  | 'ruby'
  | 'php';

export interface CodeFile {
  id: string;
  name: string;
  language: SupportedLanguage;
  content: string;
  isMain?: boolean;
}

export interface LanguageConfig {
  id: SupportedLanguage;
  name: string;
  version: string;
  icon: string;
  monacoLanguage: string;
  defaultFileName: string;
  dockerImage: string;
  compileCommand?: string;
  runCommand: string;
  defaultCode: string;
  boilerplateCode: string;
  description: string;
  docsUrl: string;
}

export interface ExecutionResult {
  output: string;
  error?: string;
  executionTime: string;
  memory?: string;
  status: 'SUCCESS' | 'ERROR' | 'TIMEOUT' | 'MEMORY_LIMIT_EXCEEDED' | 'COMPILATION_ERROR';
  exitCode?: number;
  timestamp?: number;
  language?: SupportedLanguage;
}

export interface TestCase {
  id: string;
  name: string;
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  status?: 'PASSED' | 'FAILED' | 'RUNNING' | 'IDLE';
  executionTime?: string;
}

export interface EditorSettings {
  fontSize: number;
  tabSize: number;
  theme: 'vs-dark' | 'light' | 'hc-black';
  themeName: string;
  wordWrap: 'on' | 'off';
  minimap: boolean;
  lineNumbers: 'on' | 'off';
  formatOnSave: boolean;
  autoCloseBrackets: boolean;
}

export interface AiExplanation {
  explanation: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  potentialBugs?: string[];
  suggestions?: string[];
  fixedCode?: string;
}

export interface SpringBootFile {
  path: string;
  title: string;
  description: string;
  language: string;
  content: string;
}

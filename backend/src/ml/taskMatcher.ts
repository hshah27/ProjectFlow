// Runtime for the auto-allocation model trained by backend/ml/train_model.py.
// Feature engineering here MUST mirror backend/ml/common.py.
import { readFileSync } from 'node:fs';

type Tree = { left: number[]; right: number[]; feature: number[]; threshold: number[]; value: number[] };
type Model = { feature_names: string[]; init_raw: number; learning_rate: number; trees: Tree[] };

const mlDir = new URL('../../ml/', import.meta.url);
const lexicon = JSON.parse(readFileSync(new URL('skill_lexicon.json', mlDir), 'utf8')) as Record<string, string[]>;
const model = JSON.parse(readFileSync(new URL('model/task_matcher_model.json', mlDir), 'utf8')) as Model;

const DEPT_KEYS = ['backend', 'frontend', 'fullstack', 'database', 'qa', 'devops'];

export type MatchInput = {
  title: string;
  description?: string | null;
  taskDepartment?: string | null;
  estimatedHours: number;
  complexityLevel: number; // ProjectFlow task complexity, 1 (very low) to 5 (very high)
  employeeSkills: string[];
  employeeDepartment?: string | null;
  availableHours: number;
};

export type MatchResult = {
  score: number; // probability (0-1) that this assignment works out well
  complexity: 'Low' | 'Medium' | 'High';
  requiredSkills: string[];
  matchedSkills: string[];
  departmentMatch: number;
};

// 1-2 -> Low, 3 -> Medium, 4-5 -> High (mirrors complexity_from_level in backend/ml/common.py)
export function complexityIndex(level: number) {
  if (level <= 2) return 0;
  if (level === 3) return 1;
  return 2;
}

function contains(text: string, keyword: string) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`).test(text);
}

export function extractRequiredSkills(title: string, description?: string | null) {
  const text = `${title} ${description ?? ''}`.toLowerCase();
  return Object.entries(lexicon)
    .filter(([, words]) => words.some((word) => contains(text, word)))
    .map(([skill]) => skill);
}

function deptKey(name?: string | null) {
  const lowered = (name ?? '').trim().toLowerCase();
  return DEPT_KEYS.find((key) => lowered.includes(key)) ?? lowered;
}

function deptMatch(taskDept?: string | null, employeeDept?: string | null) {
  const a = deptKey(taskDept);
  const b = deptKey(employeeDept);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a === 'fullstack' || b === 'fullstack') return 0.5;
  return 0;
}

function predictTree(tree: Tree, features: number[]) {
  let node = 0;
  while (tree.left[node] !== -1) {
    node = features[tree.feature[node]] <= tree.threshold[node] ? tree.left[node] : tree.right[node];
  }
  return tree.value[node];
}

export function scoreMatch(input: MatchInput): MatchResult {
  const required = extractRequiredSkills(input.title, input.description);
  const employeeSet = new Set(input.employeeSkills.map((skill) => skill.trim().toLowerCase()).filter(Boolean));
  const matched = required.filter((skill) => employeeSet.has(skill.toLowerCase()));
  const dept = deptMatch(input.taskDepartment, input.employeeDepartment);
  const cidx = complexityIndex(input.complexityLevel);

  const features = [
    required.length ? matched.length / required.length : 0.5,
    matched.length,
    required.length,
    employeeSet.size,
    dept,
    input.availableHours,
    input.estimatedHours,
    input.availableHours - input.estimatedHours,
    input.estimatedHours / Math.max(input.availableHours, 1),
    cidx,
  ];

  let raw = model.init_raw;
  for (const tree of model.trees) raw += model.learning_rate * predictTree(tree, features);

  return {
    score: 1 / (1 + Math.exp(-raw)),
    complexity: (['Low', 'Medium', 'High'] as const)[cidx],
    requiredSkills: required,
    matchedSkills: matched,
    departmentMatch: dept,
  };
}

export type Role =
  | 'student'
  | 'counselor'
  | 'college_admin'
  | 'requirement_reviewer'
  | 'registrar'

export interface User {
  id: number
  username: string
  display_name: string
  role: Role
  department_id: number | null
  reviewer_node_id: number | null
  program_id: number | null
}

export interface Course {
  id: number
  code: string
  name: string
  half_credits: number
}

export interface RequirementNode {
  id: number
  code: string
  title: string
  node_type: 'all' | 'at_least' | 'credits' | 'leaf'
  parent_id: number | null
  min_groups: number | null
  min_half_credits: number | null
  allowed_course_codes: string | null
  sort_order: number
}

export interface GradeFact {
  id: number
  student_id: number
  course_code: string
  status: 'passed' | 'failed' | 'in_progress' | 'unknown'
  half_credits: number
  attempt: number
  term: string
  recorded_day: number
  voided: boolean
  note: string | null
}

export interface Candidate {
  id: number
  student_id: number
  program_id: number
  node_code: string
  course_code: string
  status: string
  submitted_by: number
  submitted_day: number
  decided_day: number | null
  decision_note: string | null
}

export interface CandidateStage {
  candidate_id: number
  node_code: string
  course_code: string
  status: string
  stage: string
  next_step: string
  submitted_day: number
  decided_day: number | null
  note: string | null
}

export interface Approval {
  id: number
  student_id: number
  program_id: number
  node_code: string
  course_codes: string
  status: string
  reviewer_id: number
  created_day: number
  withdrawn_day: number | null
  note: string | null
}

export interface TreeNodeResult {
  code: string
  title: string
  node_type: string
  satisfied: boolean
  half_credits: number
  half_credit_gap: number | null
  reason: string
  exempted: boolean
  courses: string[]
  children: TreeNodeResult[]
  min_half_credits?: number | null
}

export interface FormalReview {
  id: number
  student_id: number
  program_id: number
  status: string
  created_day: number
  confirmed_day: number | null
  allocation_json: string | null
  result_note: string | null
  basis_voided_day: number | null
}

export interface CorrectionTodo {
  id: number
  student_id: number
  review_id: number | null
  kind: string
  detail: string
  status: string
  created_day: number
}

export interface Objection {
  id: number
  student_id: number
  review_id: number | null
  content: string
  status: string
  created_day: number
  answer: string | null
}

export interface AuditLog {
  id: number
  student_id: number | null
  actor_id: number
  day: number
  action: string
  detail: string
}

export interface Substitution {
  id: number
  student_id: number
  program_id: number
  target_node_code: string
  source_course_code: string
  status: string
  created_day: number
  revoked_day: number | null
  reason: string | null
}

export interface Exemption {
  id: number
  student_id: number
  program_id: number
  node_code: string
  status: string
  created_day: number
  revoked_day: number | null
  reason: string | null
}

export interface LeafInfo {
  code: string
  title: string
  allowed_codes: string[]
  substituted_codes: string[]
  approved_codes: string[]
}

export interface AuditState {
  student_id: number
  program_id: number
  passed_courses: { course_code: string; half_credits: number; attempt: number; term: string }[]
  in_progress_courses: string[]
  formal_allocation: Record<string, string[]>
  tree_results: TreeNodeResult[]
  leaves_info?: LeafInfo[]
  problems: string[]
  formal_reviews: FormalReview[]
  correction_todos: CorrectionTodo[]
}

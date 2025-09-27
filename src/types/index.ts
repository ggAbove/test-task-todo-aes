export type Status = 'todo' | 'in-progress' | 'done'

export interface Task {
  id: string
  title: string
  status: Status
  tags: string[]
  subtasks: Task[]
  createdAt: Date
  updatedAt: Date
}

export interface Project {
  id: string
  name: string
  tasks: Task[]
}

export interface Filters {
  statuses: Status[]
  tags: string[]
  search: string
}

export interface AppData {
  projects: Project[]
  filters: Filters
}

export interface TaskEvents {
  deleteTask: (taskId: string) => void
  updateTask: (task: Task) => void
  addSubtask: (payload: { parentId: string, task: Task }) => void
}

export interface ProjectEvents {
  addProject: (name: string) => void
  updateProject: (projectId: string, updates: Partial<Project>) => void
  deleteProject: (projectId: string) => void
  selectProject: (projectId: string) => void
}

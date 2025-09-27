import type { Ref } from 'vue'
import type { AppData, Filters, Project, Task } from '../types'
import { computed } from 'vue'
import { useCrypto } from './useCrypto'
import { useStorage } from './useStorage'

export function useTodo(currentProjectId?: Ref<string | null>) {
  const { data, updateStorage } = useStorage()
  const { encrypt, decrypt } = useCrypto()

  // * Собираем теги только из текущего проекта
  const allTags = computed(() => {
    const tags = new Set<string>()

    // * Проверяем, есть ли проекты и текущий проект
    if (data.value.projects.length === 0)
      return []

    const projectId = currentProjectId?.value
    if (projectId === null || projectId === undefined) {
      if (data.value.projects.length > 0) {
        return []
      }
    }
    const finalProjectId = projectId ?? data.value.projects[0]?.id
    if (finalProjectId === null || finalProjectId === undefined)
      return []

    const currentProject = data.value.projects.find(p => p.id === finalProjectId)
    if (!currentProject)
      return []

    currentProject.tasks.forEach((task) => {
      task.tags.forEach(tag => tags.add(tag))
    })

    return Array.from(tags)
  })

  const filteredProjects = computed(() => {
    const { statuses, tags, search } = data.value.filters
    const lowerCaseSearch = search.toLowerCase()

    // * Фильтруем только основные задачи, подзадачи не затрагиваем
    const filterTasks = (tasks: Task[]): Task[] => {
      return tasks
        .filter((task) => {
          const matchesSearch = task.title.toLowerCase().includes(lowerCaseSearch)
          const matchesStatus = statuses.includes(task.status)
          const matchesTags = tags.length === 0 || tags.every(tag => task.tags.includes(tag))

          return matchesSearch && matchesStatus && matchesTags
        })
        .map(task => ({
          ...task,
          // * Подзадачи не фильтруются - показываем все
          subtasks: task.subtasks,
        }))
    }

    return data.value.projects.map(project => ({
      ...project,
      tasks: filterTasks(project.tasks),
    }))
  })

  const filters = computed<Filters>({
    get: () => data.value.filters,
    set: (next: Filters) => updateStorage({ ...data.value, filters: next }),
  })

  const updateFilters = (partial: Partial<Filters>): void => {
    filters.value = { ...filters.value, ...partial }
  }

  const updateTasksInProject = (projectIndex: number, taskUpdater: (tasks: Task[]) => Task[]): void => {
    if (data.value.projects.length === 0)
      return

    const newData: AppData = {
      ...data.value,
      projects: data.value.projects.map((project, index) =>
        index === projectIndex ? { ...project, tasks: taskUpdater(project.tasks) } : project,
      ),
    }
    updateStorage(newData)
  }

  const addTask = (task: Task, projectIndex = 0): void => {
    updateTasksInProject(projectIndex, tasks => [task, ...tasks])
  }

  const deleteTask = (taskId: string): void => {
    const findAndDelete = (tasks: Task[]): Task[] => {
      return tasks.filter((task) => {
        if (task.id === taskId)
          return false
        task.subtasks = findAndDelete(task.subtasks)
        return true
      })
    }

    const newData: AppData = {
      ...data.value,
      projects: data.value.projects.map(project => ({
        ...project,
        tasks: findAndDelete(project.tasks),
      })),
    }
    updateStorage(newData)
  }

  const updateTask = (updatedTask: Task): void => {
    const findAndReplace = (tasks: Task[]): Task[] => {
      return tasks.map((task) => {
        if (task.id === updatedTask.id)
          return updatedTask
        if (task.subtasks.length > 0) {
          return { ...task, subtasks: findAndReplace(task.subtasks) }
        }
        return task
      })
    }

    const newData: AppData = {
      ...data.value,
      projects: data.value.projects.map(project => ({
        ...project,
        tasks: findAndReplace(project.tasks),
      })),
    }
    updateStorage(newData)
  }

  const addSubtask = ({ parentId, task }: { parentId: string, task: Task }): void => {
    const findAndAdd = (tasks: Task[]): Task[] => {
      return tasks.map((t) => {
        if (t.id === parentId)
          return { ...t, subtasks: [task, ...t.subtasks] }
        if (t.subtasks.length > 0)
          return { ...t, subtasks: findAndAdd(t.subtasks) }
        return t
      })
    }

    const newData: AppData = {
      ...data.value,
      projects: data.value.projects.map(project => ({
        ...project,
        tasks: findAndAdd(project.tasks),
      })),
    }
    updateStorage(newData)
  }

  const exportData = async (password: string): Promise<string> => {
    const { token } = await encrypt(data.value, password)
    return token
  }

  const importData = async (token: string, password: string): Promise<boolean> => {
    const importedData = await decrypt<AppData>(token, password)

    const normalizeTasks = (tasks: (Omit<Task, 'createdAt' | 'updatedAt' | 'subtasks'> & {
      createdAt: string | Date
      updatedAt: string | Date
      subtasks: Task[]
    })[]): Task[] => {
      return tasks.map(t => ({
        ...t,
        createdAt: t.createdAt instanceof Date ? t.createdAt : new Date(t.createdAt),
        updatedAt: t.updatedAt instanceof Date ? t.updatedAt : new Date(t.updatedAt),
        subtasks: normalizeTasks(t.subtasks ?? []),
      }))
    }

    if (importedData === null || importedData === undefined || typeof importedData !== 'object') {
      throw new Error('Некорректные данные для импорта')
    }

    const normalized: AppData = {
      ...importedData,
      projects: (importedData).projects.map(project => ({
        ...project,
        tasks: normalizeTasks(project.tasks ?? []),
      })),
    }

    updateStorage(normalized)
    return true
  }

  const addProject = (name: string): Project => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      tasks: [],
    }

    const newData: AppData = {
      ...data.value,
      projects: [...data.value.projects, newProject],
    }
    updateStorage(newData)
    return newProject
  }

  const updateProject = (projectId: string, updates: Partial<Project>): void => {
    const newData: AppData = {
      ...data.value,
      projects: data.value.projects.map(project =>
        project.id === projectId ? { ...project, ...updates } : project,
      ),
    }
    updateStorage(newData)
  }

  const deleteProject = (projectId: string): void => {
    if (data.value.projects.length <= 1) {
      throw new Error('Нельзя удалить последний проект')
    }

    const newData: AppData = {
      ...data.value,
      projects: data.value.projects.filter(project => project.id !== projectId),
    }
    updateStorage(newData)
  }

  const getProjectById = (projectId: string): Project | undefined => {
    return data.value.projects.find(project => project.id === projectId)
  }

  return {
    data,
    allTags,
    filteredProjects,
    filters,
    updateFilters,
    addTask,
    deleteTask,
    updateTask,
    addSubtask,
    exportData,
    importData,
    addProject,
    updateProject,
    deleteProject,
    getProjectById,
  }
}

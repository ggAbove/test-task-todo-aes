import type { AppData, Task } from '../types'
import { useLocalStorage } from '@vueuse/core'
import { computed } from 'vue'

const STORAGE_KEY = 'todo_app_data'

// * Простые типы для хранения в localStorage
interface StorageTask {
  id: string
  title: string
  status: 'todo' | 'in-progress' | 'done'
  tags: string[]
  subtasks: StorageTask[]
  createdAt: string
  updatedAt: string
}

interface StorageProject {
  id: string
  name: string
  tasks: StorageTask[]
}

interface StorageData {
  projects: StorageProject[]
  filters: {
    statuses: ('todo' | 'in-progress' | 'done')[]
    tags: string[]
    search: string
  }
}

export function useStorage() {
  const storageData = useLocalStorage<StorageData>(STORAGE_KEY, {
    projects: [{
      id: crypto.randomUUID(),
      name: 'Новый проект',
      tasks: [],
    }],
    filters: {
      statuses: ['todo', 'in-progress', 'done'],
      tags: [],
      search: '',
    },
  } as StorageData)

  const convertStorageToAppData = (storageData: StorageData): AppData => {
    const convertTasks = (tasks: StorageTask[]): Task[] => {
      return tasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        subtasks: convertTasks(task.subtasks),
      }))
    }

    return {
      ...storageData,
      projects: storageData.projects.map(project => ({
        ...project,
        tasks: convertTasks(project.tasks),
      })),
    }
  }

  const convertAppDataToStorage = (appData: AppData): StorageData => {
    const convertTasks = (tasks: Task[]): StorageTask[] => {
      return tasks.map(task => ({
        ...task,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
        subtasks: convertTasks(task.subtasks),
      }))
    }

    return {
      ...appData,
      projects: appData.projects.map(project => ({
        ...project,
        tasks: convertTasks(project.tasks),
      })),
    }
  }

  const data = computed(() => convertStorageToAppData(storageData.value))

  const updateStorage = (newData: AppData): void => {
    storageData.value = convertAppDataToStorage(newData)
  }

  return {
    data,
    updateStorage,
  }
}

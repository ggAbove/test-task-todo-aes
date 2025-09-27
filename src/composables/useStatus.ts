import type { Status } from '../types'

export const statusList: Status[] = ['todo', 'in-progress', 'done']

const statusConfig = {
  'todo': { text: 'К выполнению', className: 'status-todo' },
  'in-progress': { text: 'В процессе', className: 'status-in-progress' },
  'done': { text: 'Готово', className: 'status-done' },
} as const

export const getStatusText = (status: Status): string => statusConfig[status].text

export const getStatusClass = (status: Status): string => statusConfig[status].className

export const getStatusMeta = (status: Status) => statusConfig[status]

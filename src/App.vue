<script setup lang="ts">
import type { Project, Task } from './types'

import { Filter, Menu, Plus } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import AddTaskForm from './components/AddTaskForm.vue'
import ExportImport from './components/ExportImport.vue'
import FilterControlsModal from './components/FilterControlsModal.vue'
import Modal from './components/Modal.vue'
import ProjectManagerModal from './components/ProjectManagerModal.vue'
import SidebarFilterControls from './components/SidebarFilterControls.vue'
import SidebarProjectManager from './components/SidebarProjectManager.vue'
import TaskList from './components/TaskList.vue'
import { usePluralize } from './composables/usePluralize'
import { useTodo } from './composables/useTodo'

defineOptions({
  name: 'App',
})

const isAddModalOpen = ref(false)
const isMobileMenuOpen = ref(false)
const isMobileFiltersOpen = ref(false)

const currentProjectId = ref<string | null>(null)

const {
  data,
  allTags,
  filteredProjects,
  filters,
  addTask,
  deleteTask,
  updateTask,
  addSubtask,
  exportData,
  importData,
  addProject,
  updateProject,
  deleteProject,
} = useTodo(currentProjectId)

// * Устанавливаем текущий проект только если есть доступные проекты
if (data.value.projects.length > 0) {
  currentProjectId.value = data.value.projects[0]?.id || null
}
else {
  currentProjectId.value = null
}

const currentProject = computed(() => {
  if (currentProjectId.value) {
    return filteredProjects.value.find(p => p.id === currentProjectId.value)
  }
  return filteredProjects.value[0]
})

const { formatTaskCount } = usePluralize()
function handleAddProject(name: string) {
  const newProject = addProject(name)
  currentProjectId.value = newProject.id
}

function handleUpdateProject(projectId: string, updates: Partial<Project>) {
  updateProject(projectId, updates)
}

function handleDeleteProject(projectId: string) {
  try {
    deleteProject(projectId)
    if (currentProjectId.value === projectId) {
      // * Устанавливаем текущий проект только если есть доступные проекты
      currentProjectId.value = data.value.projects[0]?.id || null
    }
  }
  catch (error) {
    console.error('Ошибка при удалении проекта:', (error as Error).message)
  }
}

function handleSelectProject(projectId: string) {
  currentProjectId.value = projectId
  isMobileMenuOpen.value = false
}

function openAddTaskModal() {
  isAddModalOpen.value = true
}

function closeAddTaskModal() {
  isAddModalOpen.value = false
}

function handleAddTask(task: Task) {
  const currentProjectIndex = data.value.projects.findIndex(p => p.id === currentProjectId.value)
  const index = currentProjectIndex >= 0 ? currentProjectIndex : 0
  addTask(task, index)
  closeAddTaskModal()
}

function handleDeleteTask(taskId: string) {
  deleteTask(taskId)
}

function handleUpdateTask(task: Task) {
  updateTask(task)
}

function handleAddSubtask({ parentId, task }: { parentId: string, task: Task }) {
  addSubtask({ parentId, task })
}

async function handleExport(password: string) {
  try {
    const token = await exportData(password)
    const blob = new Blob([token], { type: 'text/plain;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `todo-export-${new Date().toISOString().split('T')[0]}.txt`
    link.click()
    URL.revokeObjectURL(link.href)
  }
  catch (error) {
    console.error('Ошибка при экспорте данных.')
    console.error(error)
  }
}

async function handleImport({ token, password }: { token: string, password: string }) {
  try {
    await importData(token, password)
  }
  catch (error) {
    console.error('Ошибка при импорте данных. Проверьте пароль и целостность файла.', error)
    console.error(error)
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div class="px-3 sm:px-6">
        <div class="flex items-center justify-between py-2 sm:py-3">
          <div class="flex items-center gap-3">
            <button
              class="lg:hidden inline-flex items-center justify-center size-8 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              title="Меню проектов"
              @click="isMobileMenuOpen = !isMobileMenuOpen"
            >
              <Menu class="size-4" />
            </button>

            <h1 class="text-lg sm:text-xl font-bold text-gray-900 m-0 truncate">
              Cписок задач
            </h1>
          </div>
          <div class="flex items-center gap-2">
            <button
              class="lg:hidden inline-flex items-center justify-center size-8 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              title="Фильтры"
              @click="isMobileFiltersOpen = !isMobileFiltersOpen"
            >
              <Filter class="size-4" />
            </button>
            <ExportImport @export-data="handleExport" @import-data="handleImport" />
          </div>
        </div>
      </div>
    </header>

    <main class="flex-1 flex">
      <aside class="hidden lg:block w-80 bg-gray-50 border-r border-gray-200 flex-shrink-0 overflow-y-auto">
        <div class="p-4 space-y-4">
          <SidebarProjectManager
            :projects="data.projects"
            :current-project-id="currentProjectId || undefined"
            @add-project="handleAddProject"
            @update-project="handleUpdateProject"
            @delete-project="handleDeleteProject"
            @select-project="handleSelectProject"
          />

          <SidebarFilterControls v-model:filters="filters" :all-tags="allTags" />
        </div>
      </aside>

      <div class="flex-1 flex flex-col p-4">
        <div v-if="currentProject" class="flex-1 flex flex-col">
          <div class="bg-white border-b border-gray-200 p-4 rounded-t-lg">
            <div class="flex items-center justify-between">
              <div class="flex-1 min-w-0">
                <h2 class="text-lg font-semibold text-gray-900 m-0 truncate">
                  {{ currentProject.name }}
                </h2>
                <span class="text-sm text-gray-500">{{ formatTaskCount(currentProject.tasks.length) }}</span>
              </div>
              <button class="inline-flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg font-medium transition-all duration-150 hover:brightness-95 text-sm" @click="openAddTaskModal">
                <Plus class="size-3" />
                <span class="hidden sm:inline">Добавить задачу</span>
                <span class="sm:hidden">Добавить</span>
              </button>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto py-4">
            <TaskList
              :tasks="currentProject.tasks"
              :available-tags="allTags"
              @delete-task="handleDeleteTask"
              @update-task="handleUpdateTask"
              @add-subtask="handleAddSubtask"
            />
          </div>
        </div>

        <div v-else class="flex-1 flex items-center justify-center p-8">
          <div class="text-center text-gray-500">
            <div class="text-lg font-medium mb-2">
              Выберите проект
            </div>
            <div class="text-sm">
              Создайте или выберите проект для работы с задачами
            </div>
          </div>
        </div>
      </div>
    </main>

    <Modal v-model="isAddModalOpen" title="Новая задача">
      <AddTaskForm @add-task="handleAddTask" />
    </Modal>

    <Modal v-model="isMobileMenuOpen" title="Проекты">
      <ProjectManagerModal
        :projects="data.projects"
        :current-project-id="currentProjectId || undefined"
        @add-project="handleAddProject"
        @update-project="handleUpdateProject"
        @delete-project="handleDeleteProject"
        @select-project="handleSelectProject"
      />
    </Modal>

    <Modal v-model="isMobileFiltersOpen" title="Фильтры и поиск">
      <FilterControlsModal v-model:filters="filters" :all-tags="allTags" />
    </Modal>
  </div>
</template>

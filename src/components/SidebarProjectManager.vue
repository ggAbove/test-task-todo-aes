<script setup lang="ts">
import type { Project } from '../types'
import { Edit2, Folder, FolderOpen, Plus, Trash2 } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useModal, useModalForm } from '../composables/useModal'
import { usePluralize } from '../composables/usePluralize'
import Modal from './Modal.vue'

const props = defineProps<{
  projects: Project[]
  currentProjectId?: string
}>()

const emit = defineEmits<{
  (e: 'addProject', name: string): void
  (e: 'updateProject', projectId: string, updates: Partial<Project>): void
  (e: 'deleteProject', projectId: string): void
  (e: 'selectProject', projectId: string): void
}>()

// * Модальные окна
const { isOpen: isAddModalOpen, open: openAddModal, close: closeAddModal } = useModal()
const { isOpen: isEditModalOpen, open: openEditModal, close: closeEditModal } = useModal()

// * Формы
const { form: addForm, resetForm: resetAddForm } = useModalForm({ name: '' })
const { form: editForm, resetForm: resetEditForm } = useModalForm({ name: '', oldName: '' })

const editingProject = ref<Project | null>(null)

// * Вычисляемые свойства
const canDeleteProject = computed(() => props.projects.length > 1)

// * Используем функцию склонения
const { formatTaskCount } = usePluralize()

function handleAddProject() {
  if (addForm.value.name.trim()) {
    emit('addProject', addForm.value.name.trim())
    closeAddModal()
    resetAddForm()
  }
}

function handleOpenEditModal(project: Project) {
  editingProject.value = project
  editForm.value.name = project.name
  editForm.value.oldName = project.name
  openEditModal()
}

function handleUpdateProject() {
  if (editingProject.value && editForm.value.name.trim()) {
    emit('updateProject', editingProject.value.id, { name: editForm.value.name.trim() })
    closeEditModal()
    resetEditForm()
    editingProject.value = null
  }
}

function handleDeleteProject(projectId: string) {
  if (canDeleteProject.value) {
    // * Используем window.confirm для совместимости
    // eslint-disable-next-line no-alert
    if (window.confirm('Вы уверены, что хотите удалить этот проект? Все задачи в нем будут потеряны.')) {
      emit('deleteProject', projectId)
    }
  }
}

function handleSelectProject(projectId: string) {
  emit('selectProject', projectId)
}
</script>

<template>
  <div class="bg-white border border-gray-200 rounded-xl shadow-sm">
    <div class="p-3">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-base font-semibold text-gray-900">
          Проекты
        </h2>
        <button class="inline-flex items-center justify-center size-7 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors duration-150" title="Новый проект" @click="openAddModal">
          <Plus class="size-3" />
        </button>
      </div>

      <!-- * Список проектов -->
      <div class="space-y-2">
        <div
          v-for="project in projects"
          :key="project.id"
          class="flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors duration-200 hover:bg-gray-50 group"
          :class="{ 'bg-indigo-50 border border-indigo-200': project.id === currentProjectId }"
          @click="handleSelectProject(project.id)"
        >
          <div class="text-indigo-600 flex-shrink-0">
            <FolderOpen v-if="project.id === currentProjectId" class="size-4" />
            <Folder v-else class="size-4" />
          </div>

          <div class="flex-1 min-w-0">
            <h3 class="font-medium text-sm text-gray-900 truncate">
              {{ project.name }}
            </h3>
            <div class="text-xs text-gray-500">
              {{ formatTaskCount(project.tasks.length) }}
            </div>
          </div>

          <div class="flex gap-1 opacity-100 transition-opacity duration-200">
            <button class="inline-flex items-center justify-center size-6 rounded bg-gray-100 hover:bg-gray-200 transition-colors duration-200" title="Редактировать проект" @click.stop="handleOpenEditModal(project)">
              <Edit2 class="size-3" />
            </button>
            <button
              v-if="canDeleteProject"
              class="inline-flex items-center justify-center size-6 rounded bg-red-100 hover:bg-red-200 transition-colors duration-200"
              title="Удалить проект"
              @click.stop="handleDeleteProject(project.id)"
            >
              <Trash2 class="size-3" />
            </button>
          </div>
        </div>

        <!-- * Пустое состояние -->
        <div v-if="projects.length === 0" class="text-center py-6 text-gray-500">
          <Folder class="size-6 mx-auto mb-2 opacity-50" />
          <div class="text-xs">
            Проектов пока нет
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- * Модальное окно добавления проекта -->
  <Modal v-model="isAddModalOpen" title="Новый проект">
    <form @submit.prevent="handleAddProject">
      <input
        v-model="addForm.name"
        type="text"
        placeholder="Название проекта"
        class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white"
        required
        autofocus
      >
    </form>
    <template #footer>
      <div class="flex flex-col sm:flex-row justify-end gap-2">
        <button type="button" class="px-4 py-2 bg-transparent text-gray-600 rounded-lg font-medium transition-colors duration-150 hover:bg-gray-100 text-sm sm:text-base" @click="closeAddModal">
          Отмена
        </button>
        <button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium transition-all duration-150 hover:brightness-95 text-sm sm:text-base" @click="handleAddProject">
          Создать
        </button>
      </div>
    </template>
  </Modal>

  <!-- * Модальное окно редактирования проекта -->
  <Modal v-model="isEditModalOpen" title="Редактировать проект">
    <form @submit.prevent="handleUpdateProject">
      <input
        v-model="editForm.name"
        type="text"
        placeholder="Название проекта"
        class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white"
        required
        autofocus
      >
    </form>
    <template #footer>
      <div class="flex flex-col sm:flex-row justify-end gap-2">
        <button type="button" class="px-4 py-2 bg-transparent text-gray-600 rounded-lg font-medium transition-colors duration-150 hover:bg-gray-100 text-sm sm:text-base" @click="closeEditModal">
          Отмена
        </button>
        <button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium transition-all duration-150 hover:brightness-95 text-sm sm:text-base" @click="handleUpdateProject">
          Сохранить
        </button>
      </div>
    </template>
  </Modal>
</template>

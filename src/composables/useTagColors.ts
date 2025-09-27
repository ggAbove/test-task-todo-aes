// * Предопределенные цвета для тегов
const TAG_COLORS = [
  { name: 'indigo', bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-200' },
  { name: 'blue', bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
  { name: 'green', bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
  { name: 'yellow', bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
  { name: 'orange', bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
  { name: 'red', bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
  { name: 'purple', bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' },
  { name: 'pink', bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-200' },
  { name: 'gray', bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200' },
  { name: 'emerald', bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' },
] as const

export function useTagColors() {
  // * Функция для получения цвета тега на основе его хеша
  const getTagColor = (tag: string) => {
    // * Простой хеш для стабильного распределения цветов
    let hash = 0
    for (let i = 0; i < tag.length; i++) {
      const char = tag.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // * Конвертируем в 32-битное число
    }

    const colorIndex = Math.abs(hash) % TAG_COLORS.length
    return TAG_COLORS[colorIndex]
  }

  // * Функция для получения CSS классов тега
  const getTagClasses = (tag: string) => {
    const color = getTagColor(tag)
    if (!color)
      return 'bg-gray-100 text-gray-800 border-gray-200'
    return `${color.bg} ${color.text} ${color.border}`
  }

  // * Функция для получения CSS классов тега с hover эффектом
  const getTagClassesWithHover = (tag: string) => {
    const color = getTagColor(tag)
    if (!color)
      return 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200'
    const hoverBg = color.bg.replace('100', '200')
    return `${color.bg} ${color.text} ${color.border} hover:${hoverBg}`
  }

  // * Функция для получения CSS классов тега в режиме фильтра
  const getFilterTagClasses = (tag: string, isSelected: boolean) => {
    const color = getTagColor(tag)
    if (isSelected && color) {
      return `${color.bg} ${color.text} ${color.border}`
    }
    else {
      return `bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200`
    }
  }

  return {
    TAG_COLORS,
    getTagColor,
    getTagClasses,
    getTagClassesWithHover,
    getFilterTagClasses,
  }
}

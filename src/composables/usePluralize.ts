export function usePluralize() {
  const pluralizeTask = (count: number): string => {
    const lastDigit = count % 10
    const lastTwoDigits = count % 100

    // * Исключения для чисел, оканчивающихся на 11-19
    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
      return 'задач'
    }

    // * Склонение по последней цифре
    switch (lastDigit) {
      case 1:
        return 'задача'
      case 2:
      case 3:
      case 4:
        return 'задачи'
      default:
        return 'задач'
    }
  }

  const formatTaskCount = (count: number): string => {
    return `${count} ${pluralizeTask(count)}`
  }

  return {
    pluralizeTask,
    formatTaskCount,
  }
}

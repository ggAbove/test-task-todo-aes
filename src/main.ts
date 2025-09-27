import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

// * Создаем приложение с правильной типизацией
// eslint-disable-next-line ts/no-unsafe-argument
const app = createApp(App)
app.mount('#app')

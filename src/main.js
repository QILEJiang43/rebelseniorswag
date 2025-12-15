import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

// Router
import router from './router'

// Bootstrap 5
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'


createApp(App)
  .use(router)   //  Esto es lo que activa el router
  .mount('#app')

import { createApp } from 'vue'
import App from './App.vue'
import router from './router/router.js';
import api, { API_BASE } from './api'

const app = createApp(App);

// make API base and axios instance available globally
app.config.globalProperties.$api = API_BASE
app.config.globalProperties.$http = api

app.use(router);
app.mount('#app')

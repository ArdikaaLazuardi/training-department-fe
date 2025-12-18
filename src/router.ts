import { createRouter, createWebHistory } from 'vue-router'
import DepartmentsPage from './pages/DepartmentsPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/departments' },
    { path: '/departments', component: DepartmentsPage },
  ],
})

export default router

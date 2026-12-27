import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import InspectorView from '@/views/InspectorView.vue'
import { redirectOldLink } from './oldLinks'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/inspect/:commitHash',
      name: 'InspectorSingle',
      component: InspectorView,
      beforeEnter: redirectOldLink
    },
    {
      path: '/inspect/:baseHash/vs/:diffeeHash',
      name: 'InspectorComparison',
      component: InspectorView,
      beforeEnter: redirectOldLink
    }
  ]
})

export default router

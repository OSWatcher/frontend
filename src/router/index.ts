import { createRouter, createWebHistory } from 'vue-router'
import CensusView from '@/views/CensusView.vue'
import HomeView from '@/views/HomeView.vue'
import InspectorView from '@/views/InspectorView.vue'
import MatrixView from '@/views/MatrixView.vue'
import ProvenanceView from '@/views/ProvenanceView.vue'
import TimelineView from '@/views/TimelineView.vue'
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
    },
    // The same matrix: of a branch, or of the given commits
    { path: '/heatmap', name: 'heatmap', component: MatrixView },
    { path: '/compare', name: 'compare', component: MatrixView },
    { path: '/census', name: 'census', component: CensusView },
    { path: '/timeline', name: 'timeline', component: TimelineView },
    { path: '/provenance', name: 'provenance', component: ProvenanceView }
  ]
})

export default router

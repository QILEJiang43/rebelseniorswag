import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Inicio.vue'
import Custom from '../pages/Custom.vue'
import Galeria from '../pages/Galeria.vue'
import Anciano from '../pages/Anciano.vue'
import Historia from '../pages/Historia.vue'

const routes = [
	{ path: '/', name: 'home', component: () => import('../pages/Inicio.vue') },
	{ path: '/home', name: 'home-alias', component: () => import('../pages/Inicio.vue') },
	{ path: '/custom', name: 'custom', component: () => import('../pages/Custom.vue') },
	{ path: '/galeria', name: 'galeria', component: () => import('../pages/Galeria.vue') },
	{ path: '/anciano', name: 'anciano', component: () => import('../pages/Anciano.vue') },
	{ path: '/historia', name: 'historia', component: () => import('../pages/Historia.vue') },
	{ path: '/virtual-mirror', name: 'virtual-mirror', component: () => import('../pages/VirtualMirror.vue') },
	{ path: '/:pathMatch(.*)*', redirect: '/' }
]


const router = createRouter({
history: createWebHistory(import.meta.env.BASE_URL),
routes
})


export default router
import Vue from 'vue'
import App from './App.vue'
import ResponsiveCalendar from '../index'

Vue.use(ResponsiveCalendar)
new Vue(App).$mount('#app')

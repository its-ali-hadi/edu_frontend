
<template>
    <Header @toggle="toggleSideBar" @dark="toggleDarkMode"/>
    <SideBar :isActive="isSidebarActive"/>
    <router-view></router-view>
    <Footer />
</template>

<script setup>
import { ref, watch } from 'vue'

import Header from './components/layouts/header.vue'
import SideBar from './components/layouts/sideBar.vue'
import Footer from './components/layouts/footer.vue'

const isSidebarActive = ref(false)

function toggleSideBar() {
  isSidebarActive.value = !isSidebarActive.value
}
watch(isSidebarActive, (newVal) => {
  if (newVal) {
    document.body.classList.add('active')
  } else {
    document.body.classList.remove('active')
  }
})

function toggleDarkMode() {
  const toggleBtn = document.getElementById('toggle-btn')
  document.body.classList.toggle('dark')
  if (document.body.classList.contains('dark')) {
    toggleBtn.classList.replace('fa-sun', 'fa-moon')
  } else {
    toggleBtn.classList.replace('fa-moon', 'fa-sun')
  }
}
</script>

<style scoped></style>

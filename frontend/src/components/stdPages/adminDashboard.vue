<template>
  <section class="admin-dashboard">
    <h1>Admin Dashboard</h1>

    <div class="admin-actions">
      <RouterLink to="/admin/promo/create" class="btn">Add Promo Code</RouterLink>
      <RouterLink to="/admin/promo" class="btn">Query Promo Codes</RouterLink>
      <!-- Manage Admins: only visible to superadmin -->
  <RouterLink v-if="isSuperAdmin" to="/admin/manage" class="btn special">إدارة المدراء</RouterLink>
  <RouterLink v-if="isSuperAdmin" to="/admin/teacher/add" class="btn">إضافة أستاذ</RouterLink>
    </div>

    <section class="logs">
      <h2>Logs</h2>
      <button class="btn" disabled>View Logs (coming soon)</button>
    </section>

    <section class="management">
      <h2>User & Teacher Management</h2>
      <div class="cards">
        <div class="card">Manage Students (UI only)</div>
        <div class="card">Manage Teachers (UI only)</div>
      </div>
    </section>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const isSuperAdmin = ref(false)
onMounted(() => {
  try {
    const raw = localStorage.getItem('user')
    if (raw) {
      const u = JSON.parse(raw)
      isSuperAdmin.value = (u.role === 'superadmin')
    }
  } catch (e) {
    console.warn('Could not read local user role', e)
  }
})
</script>

<style scoped>
.admin-actions{ display:flex; gap:1rem; margin-bottom:1rem }
.cards{ display:flex; gap:1rem }
.card{ padding:1rem; border:1px solid #ddd; border-radius:6px }
</style>

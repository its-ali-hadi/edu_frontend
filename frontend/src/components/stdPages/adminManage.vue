<template>
  <section class="admin-manage">
    <h1>إدارة المدراء</h1>
    <p>هذه الصفحة خاصة بالـ Super Admin فقط. هنا ستكون واجهة لإضافة/إدارة حسابات المدراء.</p>
    <div class="placeholder">
      <RouterLink to="/admin/admin/add" class="btn">إضافة مدير</RouterLink>
      <button class="btn" disabled>تحرير صلاحيات (قريبًا)</button>
    </div>

    <section class="admins-list">
      <h2>قائمة المدراء</h2>
      <div v-if="loading">Loading...</div>
      <table v-if="!loading && admins.length">
        <thead><tr><th>ID</th><th>الاسم</th><th>الإيميل</th><th>الدور</th></tr></thead>
        <tbody>
          <tr v-for="a in admins" :key="a.id"><td>{{ a.id }}</td><td>{{ a.name }}</td><td>{{ a.email }}</td><td>{{ a.role }}</td></tr>
        </tbody>
      </table>
      <div v-if="!loading && !admins.length">No admins yet</div>
    </section>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../api'

const admins = ref([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    const res = await api.get('/api/admin/admins/list')
    admins.value = res.data
  } catch (e) {
    console.error('Failed to load admins', e)
    admins.value = []
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.placeholder{ display:flex; gap:1rem }
table{ width:100%; border-collapse:collapse }
th,td{ padding:0.4rem; border:1px solid #ddd }
</style>

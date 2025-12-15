<template>
  <section class="admin-promo-create">
    <h1 class="heading">Create Promo Codes (Admin)</h1>

    <div class="form-container">
      <label>Course</label>
      <select v-model="courseId">
        <option disabled value="">Select a course</option>
        <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }}</option>
      </select>

      <label>Count</label>
      <input type="number" v-model.number="count" min="1" />

      <label>Uses per code (leave empty for unlimited)</label>
      <input type="number" v-model.number="usesLeft" min="1" />

      <label>Expires at</label>
      <input type="datetime-local" v-model="expiresAt" />

      <label>Prefix (optional)</label>
      <input type="text" v-model="prefix" />

      <button @click="createPromo">Create</button>

      <p v-if="message">{{ message }}</p>
    </div>

  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../api'
import { useRouter } from 'vue-router'

const courses = ref([])
const courseId = ref('')
const count = ref(1)
const usesLeft = ref(null)
const expiresAt = ref('')
const prefix = ref('')
const message = ref('')
const router = useRouter()

onMounted(async () => {
  try {
    const res = await api.get('/api/courses')
    courses.value = res.data
  } catch (e) {
    console.error('Failed to load courses', e)
  }
})

async function createPromo() {
  try {
    const payload = { course_id: courseId.value, count: count.value, uses_left: usesLeft.value || null, expires_at: expiresAt.value || null, prefix: prefix.value }
    const res = await api.post('/api/admin/promo', payload)
    message.value = `Created ${res.data.created.length} codes`;
  // navigate to list and pass course_id so list auto-loads
  router.push({ name: 'admin-promo', query: { course_id: courseId.value } })
  } catch (err) {
    console.error(err)
    message.value = err.response?.data?.message || 'Creation failed'
  }
}
</script>

<style scoped>
.form-container{ display:flex; flex-direction:column; gap:0.8rem; max-width:600px }
.form-container label{ font-weight:600 }
.form-container input, .form-container select{ padding:0.6rem }
</style>
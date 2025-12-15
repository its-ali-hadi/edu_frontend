<template>
  <section class="subscribe-page">
    <div class="card">
      <h2>Enter Promo Code</h2>
      <p>Enter a promo code to subscribe to this course.</p>
      <input v-model="promo" placeholder="Promo code" />
      <div class="actions">
        <button @click="submit" :disabled="loading">Apply</button>
        <button @click="cancel" class="muted">Cancel</button>
      </div>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="success" class="success">{{ success }}</p>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../../api'

const route = useRoute()
const router = useRouter()
const promo = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')

async function submit() {
  error.value = ''
  success.value = ''
  const raw = localStorage.getItem('user')
  const token = localStorage.getItem('token')
  if (!raw || !token) return router.push({ name: 'login' })
  const user = JSON.parse(raw)
  const courseId = route.params.id
  if (!courseId) return error.value = 'Missing course id'
  if (!promo.value) return error.value = 'Enter promo code'
  loading.value = true
  try {
  const res = await api.post(`/api/users/${user.id}/courses/subscribe`, { course_id: courseId, promo_code: promo.value })
    success.value = res.data.message || 'Subscribed'
    // redirect back to course after short delay
    setTimeout(() => router.push({ name: 'course', params: { id: courseId } }), 900)
  } catch (err) {
    error.value = err.response?.data?.message || 'Subscribe failed'
  } finally {
    loading.value = false
  }
}

function cancel() {
  const courseId = route.params.id
  router.push({ name: 'course', params: { id: courseId } })
}
</script>

<style scoped>
.subscribe-page { max-width:560px; margin:40px auto }
.card { padding:20px; background:#fff; border-radius:8px }
input { width:100%; padding:8px; margin:8px 0 }
.actions { display:flex; gap:8px }
.error { color:#b00 }
.success { color:green }
.muted { background:transparent; border:1px solid #ddd }
</style>

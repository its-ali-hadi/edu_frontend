<template>
  <section class="admin-add-teacher">
    <h1>إضافة أستاذ جديد</h1>
    <form @submit.prevent="onSubmit" enctype="multipart/form-data">
      <div>
        <label>الاسم</label>
        <input v-model="name" required />
      </div>
      <div>
        <label>الإيميل</label>
        <input v-model="email" type="email" required />
      </div>
      <div>
        <label>كلمة السر</label>
        <input v-model="password" type="password" required />
      </div>
      <div>
        <label>نبذة (اختياري)</label>
        <textarea v-model="bio"></textarea>
      </div>
      <div>
        <label>صورة الملف الشخصي (اختياري)</label>
        <input type="file" @change="onFileChange" accept="image/*" />
      </div>
      <div>
        <button class="btn" type="submit">إضافة</button>
        <RouterLink to="/admin-dashboard" class="btn">إلغاء</RouterLink>
      </div>
    </form>
    <div v-if="message" class="message">{{ message }}</div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import api from '../../api'
import { useRouter } from 'vue-router'

const name = ref('')
const email = ref('')
const password = ref('')
const bio = ref('')
const message = ref('')
const router = useRouter()

const file = ref(null)

function onFileChange(e) {
  const f = e.target.files && e.target.files[0]
  if (f) file.value = f
}

async function onSubmit() {
  try {
    const form = new FormData()
    form.append('name', name.value)
    form.append('email', email.value)
    form.append('password', password.value)
    form.append('bio', bio.value || '')
    if (file.value) form.append('profile', file.value)
    const res = await api.post('/api/teachers/admin/add', form, { headers: { 'Content-Type': 'multipart/form-data' } })
    message.value = 'تمت الإضافة بنجاح'
    setTimeout(() => router.push('/admin-dashboard'), 800)
  } catch (err) {
    console.error('Failed to add teacher', err)
    message.value = err?.response?.data?.message || 'فشل الإضافة'
  }
}
</script>

<style scoped>
.admin-add-teacher form{ display:flex; flex-direction:column; gap:0.5rem; max-width:480px }
.message{ margin-top:0.8rem }
</style>

<template>
  <section class="profile-page">
    <div v-if="isTeacher">
      <!-- teacher-like profile (same layout as teacher/:id) -->
      <div class="card">
        <div class="tutor" style="display:flex; gap:16px; align-items:center;">
          <img :src="teacher.profileUrl ? teacher.profileUrl : (teacher.image || profileSrc || '/images/pic-2.jpg')" alt="teacher" style="width:120px;height:120px;object-fit:cover;border-radius:8px;" />
          <div>
            <h2>{{ teacher.name }}</h2>
            <p>{{ teacher.email }}</p>
            <div style="margin-top:8px">
              <RouterLink to="/test" class="inline-btn">Edit profile</RouterLink>
              <button class="btn-logout" @click="handleLogout" style="margin-left:8px">Logout</button>
            </div>
          </div>
        </div>

        <div style="margin-top:16px">
          <h3>About</h3>
          <p>{{ teacher.bio || 'No bio yet.' }}</p>
        </div>

        <div style="margin-top:16px">
          <h3>Courses</h3>
          <div class="box-container">
              <div class="box" v-for="c in teacher.courses" :key="c.id">
              <div class="thumb"><img :src="c.image || c.thumb || '/images/thumb-1.png'" :alt="c.title" /></div>
              <h4>{{ c.title }}</h4>
              <RouterLink :to="`/courses/${c.id}`" class="inline-btn">view course</RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else>
      <div class="card">
        <div class="avatar">
          <img :src="profileSrc || '/images/pic-1.jpg'" alt="profile" />
          <div style="margin-top:8px">
        <input type="file" @change="onFileChange" accept="image/*" />
        <button class="btn" @click="uploadProfile" :disabled="uploading">{{ uploading ? 'Uploading...' : 'Change Photo' }}</button>
          </div>
        </div>
        <h2>{{ user?.name || 'Guest' }}</h2>
        <p>{{ user?.email }}</p>
        <h3>Enrolled courses</h3>
        <ul>
          <li v-for="c in courses" :key="c.id">{{ c.title }}</li>
        </ul>
            <div class="actions" v-if="user">
              <button class="btn-logout" @click="handleLogout">Logout</button>
            </div>
      </div>
    </div>

  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api, { API_BASE } from '../../api'
import { RouterLink } from 'vue-router'

const user = ref(null)
const courses = ref([])
const profileSrc = ref('')
const file = ref(null)
const uploading = ref(false)
const isTeacher = ref(false)
const teacher = ref({ name: '', email: '', bio: '', image: '', courses: [] })

async function handleLogout () {
  try {
    const token = localStorage.getItem('token')
    if (token) {
  await axios.post('/api/auth/logout', {})
    }
  } catch (err) {
    console.error('logout error', err)
  } finally {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    // navigate to login page
    window.location.href = '/#/login'
  }
}

onMounted(async () => {
  try {
    
    const raw = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    if (!raw || !token) return
    user.value = JSON.parse(raw)
    // If user is teacher, fetch teacher profile and courses
    if (user.value.role === 'teacher') {
      isTeacher.value = true
      try {
  const resT = await api.get(`/api/teachers/${user.value.id}`)
        // resT should contain teacher details; fetch their courses separately
        teacher.value = resT.data || { name: user.value.name, email: user.value.email }
  const resCourses = await api.get(`/api/teachers/${user.value.id}/courses`)
        teacher.value.courses = resCourses.data || []
  // prefer full URL returned by API, otherwise point to the new /api/users/:id/photo route
  if (teacher.value.profileUrl) profileSrc.value = teacher.value.profileUrl
  else profileSrc.value = `${API_BASE}/api/users/${teacher.value.id}/photo`
      } catch (err) {
        console.warn('Could not fetch teacher data', err)
      }
    } else {
      // fetch user's courses and info from backend
  const res = await api.get(`/api/users/${user.value.id}/courses`)
      user.value = res.data.user
      courses.value = res.data.courses || []
  if (user.value.profileUrl) profileSrc.value = user.value.profileUrl
  else profileSrc.value = `${API_BASE}/api/users/${user.value.id}/photo`
    }
  } catch (e) {
    console.error('profile load error', e)
  }
})

function onFileChange (e) {
  file.value = e.target.files[0]
}

async function uploadProfile () {
  if (!file.value) return
  if (!user.value || !user.value.id) return
  uploading.value = true
  try {
    const form = new FormData()
    form.append('profile', file.value)
    const token = localStorage.getItem('token')
    let res
    if (user.value.role === 'teacher') {
  res = await api.post(`/api/teachers/${user.value.id}/profile`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
    } else {
  res = await api.post(`/api/users/${user.value.id}/profile`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
    }
    const profileUrl = res.data.profileUrl
    if (profileUrl) {
      profileSrc.value = profileUrl
      // update localStorage user entry
      try {
        const raw = localStorage.getItem('user')
        if (raw) {
          const u = JSON.parse(raw)
          u.profileUrl = profileUrl
          localStorage.setItem('user', JSON.stringify(u))
        }
      } catch (e) {
        console.warn('Could not update localStorage user with profileUrl', e)
      }
    }
  } catch (e) {
    console.error('profile upload failed', e)
    alert(e.response?.data?.message || 'Upload failed')
  } finally {
    uploading.value = false
  }
}

function onImgError (e) {
  const el = e.target
  el.onerror = null
  el.src = '/images/pic-1.jpg'
}
</script>

<style scoped>
.profile-page { max-width:900px; margin:32px auto; padding:16px }
.card { padding:20px; border-radius:8px; background:#fff; box-shadow:0 6px 18px rgba(0,0,0,0.06) }
.avatar img { width:120px; height:120px; object-fit:cover; border-radius:50% }
ul { list-style: none; padding:0 }
li { padding:6px 0 }
</style>

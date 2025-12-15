<template>
  <section class="admin-promo-list">
    <h1 class="heading">Promo Codes by Course</h1>

    <div class="controls">
        <label>Course</label>
        <select v-model="courseId" @change="loadPromos">
        <option disabled value="">Select a course</option>
        <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }}</option>
      </select>
        <label>Sort</label>
        <select v-model="sortOption" @change="applySort">
          <option value="expires_asc">Expiry: nearest first</option>
          <option value="expires_desc">Expiry: latest first</option>
          <option value="uses_left_asc">Uses left: fewest first</option>
          <option value="uses_left_desc">Uses left: most first</option>
          <option value="active_first">Active first</option>
          <option value="inactive_first">Inactive first</option>
        </select>
    </div>

    <div v-if="loading">Loading...</div>
    <table v-if="!loading && promos.length">
      <thead>
        <tr>
          <th>Code</th>
          <th>Uses Left</th>
          <th>Expires At</th>
          <th>Active</th>
          <th>Used By</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in promos" :key="p.id">
          <td>{{ p.code }}</td>
          <td>{{ p.uses_left ?? '∞' }}</td>
          <td>{{ p.expires_at ?? '-' }}</td>
          <td>{{ p.active ? 'Yes' : 'No' }}</td>
          <td>{{ (p.used_by || []).length }}</td>
          <td>
            <button @click="toggleActive(p)">{{ p.active ? 'Disable' : 'Enable' }}</button>
            <button @click="showUsed(p)">Show Users</button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Users modal -->
    <div v-if="modalVisible" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-header">
          <h3>Users who used code</h3>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        <div class="modal-body">
          <table class="users-table">
            <thead>
              <tr><th>Avatar</th><th>ID</th><th>Name / Email</th></tr>
            </thead>
            <tbody>
              <tr v-for="u in modalUsers" :key="u.id">
                <td><img :src="u.profileUrl || defaultAvatar" class="avatar" /></td>
                <td>{{ u.id }}</td>
                <td>{{ u.name || u.email || 'Unknown' }}</td>
              </tr>
              <tr v-if="modalUsers.length === 0"><td colspan="3">No users yet</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="!loading && !promos.length">No promos for selected course.</div>

    <div v-if="usedList.length">
      <h3>Used By (user ids)</h3>
      <pre>{{ usedList.join(', ') }}</pre>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import api from '../../api'

const courses = ref([])
const courseId = ref('')
const promos = ref([])
const loading = ref(false)
const usedList = ref([])
const route = useRoute()

// UI state
const sortOption = ref('expires_asc')
const modalVisible = ref(false)
const modalUsers = ref([])
const defaultAvatar = '/images/default-avatar.svg'

onMounted(async () => {
  try {
    const res = await api.get('/api/courses')
    courses.value = res.data
  } catch (e) {
    console.error('Failed to load courses', e)
  }
  // if route has course_id in query, set it and load
  if (route.query && route.query.course_id) {
    courseId.value = route.query.course_id
    loadPromos()
  }
})

// reload if query changes (e.g., after create navigates back)
watch(() => route.query.course_id, (val) => {
  if (val) {
    courseId.value = val
    loadPromos()
  }
})

async function loadPromos() {
  if (!courseId.value) return
  loading.value = true
  try {
    const res = await api.get('/api/admin/promo', { params: { course_id: courseId.value } })
    promos.value = res.data
    applySort()
  } catch (e) {
    console.error('Failed to load promos', e)
    promos.value = []
  } finally {
    loading.value = false
  }
}

function applySort() {
  if (!promos.value) return
  const arr = [...promos.value]
  switch (sortOption.value) {
    case 'expires_asc':
      arr.sort((a, b) => {
        if (!a.expires_at) return 1
        if (!b.expires_at) return -1
        return new Date(a.expires_at) - new Date(b.expires_at)
      })
      break
    case 'expires_desc':
      arr.sort((a, b) => {
        if (!a.expires_at) return 1
        if (!b.expires_at) return -1
        return new Date(b.expires_at) - new Date(a.expires_at)
      })
      break
    case 'uses_left_asc':
      arr.sort((a, b) => ((a.uses_left || Infinity) - (b.uses_left || Infinity)))
      break
    case 'uses_left_desc':
      arr.sort((a, b) => ((b.uses_left || -Infinity) - (a.uses_left || -Infinity)))
      break
    case 'active_first':
      arr.sort((a, b) => (b.active - a.active))
      break
    case 'inactive_first':
      arr.sort((a, b) => (a.active - b.active))
      break
  }
  promos.value = arr
}

async function toggleActive(p) {
  try {
    const res = await api.patch(`/api/admin/promo/${p.id}`, { active: p.active ? 0 : 1 })
    Object.assign(p, res.data)
    applySort()
  } catch (e) {
    console.error(e)
  }
}

async function openUsersModal(ids) {
  modalUsers.value = []
  modalVisible.value = true
  if (!ids || !ids.length) return
  try {
    const promises = ids.map(id => api.get(`/api/users/${id}`).then(r => r.data).catch(err => {
      console.error('Failed to fetch user', id, err)
      return null
    }))
    const results = await Promise.all(promises)
    modalUsers.value = results.filter(x => x).map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      profileUrl: u.profileUrl || defaultAvatar
    }))
  } catch (e) {
    console.error('Failed to load users', e)
  }
}

function closeModal() {
  modalVisible.value = false
  modalUsers.value = []
}

async function showUsed(p) {
  try {
    if (courseId.value) {
      const res = await api.get('/api/admin/promo', { params: { course_id: courseId.value } })
      const latest = res.data.find(x => x.id === p.id)
      const ids = (latest && latest.used_by) ? latest.used_by : []
      usedList.value = ids
      await openUsersModal(ids)
    } else {
      const ids = p.used_by || []
      usedList.value = ids
      await openUsersModal(ids)
    }
  } catch (e) {
    console.error('Failed to refresh promo before showing users', e)
    const ids = p.used_by || []
    usedList.value = ids
    await openUsersModal(ids)
  }
}
</script>

<style scoped>
.controls{ display:flex; gap:0.6rem; align-items:center }
table{ width:100%; border-collapse:collapse }
th,td{ padding:0.4rem; border:1px solid #ddd }
</style>
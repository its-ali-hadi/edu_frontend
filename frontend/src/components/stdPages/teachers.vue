<template>
  <section class="teachers">
    <h1 class="heading">expert teachers</h1>

    <form class="search-tutor">
      <input
        type="text"
        v-model="searchQuery"
        placeholder="search tutor..."
        required
        maxlength="100"
        style="border: none;"
      />
    </form>

    <div class="box-container">
      <!-- عرض كرت خاص بالدعوة للتسجيل -->
      <div class="box offer">
        <h3>become a tutor</h3>
        <p>
          Lorem, ipsum dolor sit amet consectetur adipisicing elit. Deleniti,
          dolores? Lorem ipsum dolor sit amet.
        </p>
        <RouterLink to="/register" class="inline-btn">get started</RouterLink>
      </div>

      <!-- عرض الكروت من المصفوفة -->
      <div
        v-for="teacher in filteredTeachers"
        :key="teacher.id"
        class="box"
      >
        <div class="tutor">
          <img :src="teacher.image" :alt="teacher.name" />
          <div>
            <h3>{{ teacher.name }}</h3>
            <span>{{ teacher.role }}</span>
          </div>
        </div>
        <p>total courses : <span>{{ teacher.playlists }}</span></p>
        <p>total videos : <span>{{ teacher.videos }}</span></p>
        <p>total likes : <span>{{ teacher.likes }}</span></p>
        <RouterLink
          :to="`/teachers/${teacher.id}`"
          class="inline-btn"
        >
          view profile
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
// fetch teachers from backend
import { onMounted, ref } from 'vue'
import api from '../../api'

const teachers = ref([])

onMounted(async () => {
  try {
    const res = await api.get('/api/teachers')
    const host = import.meta.env.VITE_API_BASE || (window.location.protocol + '//' + window.location.hostname + ':3000')
    // Start with base data
    const base = res.data.map(t => ({
      id: t.id,
      name: t.name,
      role: t.bio || 'teacher',
      playlists: 0,
      videos: 0,
      likes: t.likes || 0,
      image: t.profileUrl ? t.profileUrl : (t.profile ? host + '/uploads/profiles/' + t.profile : '/images/pic-2.jpg')
    }))

    // For each teacher fetch their courses, then sum videos per course
    // We parallelize per-teacher
    const teacherStatsPromises = base.map(async tch => {
      try {
        const cRes = await api.get(`/api/teachers/${tch.id}/courses`)
  const courses = cRes.data || []
  // For each course, fetch videos list to count and sum likes (parallel)
  const videosPromises = courses.map(c => api.get(`/api/courses/${c.id}/videos`).then(r => (r.data || [])).catch(() => []))
  const videosArrays = await Promise.all(videosPromises)
  const totalVideos = videosArrays.reduce((s, arr) => s + arr.length, 0)
  const totalLikes = videosArrays.reduce((s, arr) => s + arr.reduce((ss, v) => ss + (v.likes || 0), 0), 0)
  return { id: tch.id, playlists: courses.length, videos: totalVideos, likes: totalLikes }
      } catch (e) {
        return { id: tch.id, playlists: 0, videos: 0 }
      }
    })

    const stats = await Promise.all(teacherStatsPromises)
    // merge stats into base
    teachers.value = base.map(t => {
      const s = stats.find(x => x.id === t.id) || { playlists: 0, videos: 0, likes: 0 }
      return { ...t, playlists: s.playlists, videos: s.videos, likes: s.likes }
    })
  } catch (err) {
    console.error('Could not load teachers', err)
  }
})

const searchQuery = ref('')

// فلترة حسب البحث
const filteredTeachers = computed(() => {
  if (!searchQuery.value) return teachers.value
  return teachers.value.filter(t =>
    t.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})


</script>

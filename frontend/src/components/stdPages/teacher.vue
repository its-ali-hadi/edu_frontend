<template>
  <!-- teacher profile section -->
  <section class="teacher-profile">
    <h1 class="heading">profile details</h1>

    <div class="details" v-if="teacher">
      <div class="tutor">
        <img :src="teacher.profileUrl ? teacher.profileUrl : (teacher.image || '/images/pic-2.jpg')" :alt="teacher.name" />
        <h3>{{ teacher.name }}</h3>
        <span>{{ teacher.role }}</span>
      </div>
      <div class="flex">
        <p>total courses <span>{{ teacher.stats.playlists }}</span></p>
        <p>total videos <span>{{ teacher.stats.videos }}</span></p>
        <p>total likes <span>{{ teacher.stats.likes }}</span></p>
        <p>total comments <span>{{ teacher.stats.comments }}</span></p>
      </div>
    </div>
  </section>

  <!-- courses section -->
  <section class="courses" v-if="teacher">
    <h1 class="heading">our courses</h1>

    <div class="box-container">
      <div
        class="box"
        v-for="course in teacher.courses"
        :key="course.id"
      >
        <div class="thumb">
          <img :src="course.thumb ? course.thumb : (course.image || '/images/thumb-1.png')" :alt="course.title" />
          <span>{{ course.videos }} videos</span>
        </div>
        <h3 class="title">{{ course.title }}</h3>
        <RouterLink
          :to="`/courses/${course.id}`"
          class="inline-btn"
        >
          view course
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api, { API_BASE } from '../../api'

const route = useRoute()
const teacher = ref(null)

onMounted(async () => {
  const id = route.params.id
  if (!id) return
  try {
    // fetch teacher basic info
    const tRes = await api.get(`/api/teachers/${id}`)
    const t = tRes.data

    // fetch teacher's courses
    const cRes = await api.get(`/api/teachers/${id}/courses`)
    const courses = cRes.data || []

    // for each course, fetch videos count (use lightweight /api/courses/:id/videos)
    // run requests in parallel
    const videosPromises = courses.map(c => api.get(`/api/courses/${c.id}/videos`).then(r => r.data || []).catch(() => []))
    const videosArrays = await Promise.all(videosPromises)

    // enrich courses with thumb and videos count
    const backendHost = API_BASE || (window.location.protocol + '//' + window.location.hostname + ':3000')
    const enrichedCourses = courses.map((c, idx) => ({
      ...c,
      videos: videosArrays[idx].length,
      thumb: c.thumb ? (c.thumb.startsWith('http') ? c.thumb : `${backendHost}/uploads/courses/${c.thumb}`) : (c.image || '/images/thumb-1.png')
    }))

  // compute totals
  const totalPlaylists = enrichedCourses.length
  const totalVideos = videosArrays.reduce((sum, arr) => sum + arr.length, 0)
  const totalLikes = videosArrays.reduce((sum, arr) => sum + arr.reduce((s, v) => s + (v.likes || 0), 0), 0)

    // prepare teacher object for the template
    teacher.value = {
      ...t,
      profileUrl: t.profileUrl || (t.profile ? `${backendHost}/uploads/profiles/${t.profile}` : null),
      stats: {
        playlists: totalPlaylists,
        videos: totalVideos,
  likes: totalLikes || t.likes || 0,
        comments: t.comments || 0
      },
      courses: enrichedCourses
    }
  } catch (err) {
    console.error('Error loading teacher data', err)
  }
})
</script>

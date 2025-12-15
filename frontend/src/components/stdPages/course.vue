<template>
  <!-- playlist section -->
  <section class="playlist" v-if="playlist">
    <h1 class="heading">playlist details</h1>

    <div class="row">
      <div class="col">
        <form @submit.prevent>
          <button type="submit" name="save_list">
            <i class="far fa-bookmark"></i>
            <span>save playlist</span>
          </button>
        </form>
        <div class="thumb">
          <span>{{ playlist.videos.length }} Videos</span>
          <img :src="playlist.thumb" :alt="playlist.title" />
        </div>
      </div>

      <div class="col">
        <div class="tutor">
          <img :src="playlist.tutor.image" :alt="playlist.tutor.name" />
          <div>
            <h3>{{ playlist.tutor.name }}</h3>
            <span>{{ playlist.tutor.role }}</span>
          </div>
        </div>
        <div class="details">
          <h3>{{ playlist.title }}</h3>
          <p>{{ playlist.description }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- videos container -->
  <section class="vedios-container" v-if="playlist">
    <h1 class="heading">Playlist Videos</h1>

    <div v-if="demoVideos.length && !subscribed" class="box-container">
      <RouterLink
        v-for="video in demoVideos"
        :key="video.id"
        :to="`/courses/${playlist.id}/video/${video.id}`"
        class="box"
      >
        <i class="fas fa-play"></i>
        <img :src="video.image" :alt="video.title" />
        <h3>{{ video.title }}</h3>
      </RouterLink>
      <div class="subscribe-prompt">
        <p>Subscribe to access all videos in this course.</p>
        <button class="inline-btn" @click="goToSubscribe">Subscribe Now</button>
      </div>

    </div>
    <div v-else-if="subscribed" class="box-container">
      <RouterLink
        v-for="video in playlist.videos"
        :key="video.id"
        :to="`/courses/${playlist.id}/video/${video.id}`"
        class="box"
      >
        <i class="fas fa-play"></i>
        <img :src="video.image" :alt="video.title" />
        <h3>{{ video.title }}</h3>
      </RouterLink>
    </div>

    <div v-else class="not-subscribed">
      <p>You are not subscribed to this course. Subscribe to see all videos.</p>
  <button class="inline-btn" @click="goToSubscribe">Subscribe</button>
    </div>
  </section>
</template>

<script setup>
// import { ref, onMounted } from 'vue'

import { ref, onMounted } from 'vue'
import api from '../../api'
import { useRoute, useRouter } from 'vue-router'

const playlist = ref(null)
const subscribed = ref(false)
const loading = ref(true)
const demoVideos = ref([])
const route = useRoute()
const router = useRouter()

onMounted(async () => {
  loading.value = true
    try {
    const id = route.params.id
    // get course details (includes videos and teacher info)
  const res = await api.get(`/api/courses/${id}`)
    // backend returns course object with videos array
    const course = res.data
    // compute backend host (assumes backend runs on port 3000)
    const host = window.location.protocol + '//' + window.location.hostname + ':3000'
    // normalize to match existing template structure and map thumbnails
    const videos = (course.videos || []).map(v => {
      const image = v.thumbnail
        ? `${host}/uploads/videos/${v.thumbnail}`
        : v.filename
        ? `${host}/uploads/videos/${v.filename}`
        : '/images/thumb-1.png'
      return {
        id: v.id,
        title: v.title || v.title,
        image,
        // include original fields if needed
        raw: v
      }
    })
    // separate demo videos (is_demo = true)
    demoVideos.value = videos.filter(v => v.raw.is_demo)

    // determine tutor image: prefer teacher_profileUrl, then teacher_profile filename, else try fetching teacher public info
    let tutorImage = '/images/pic-2.jpg'
    if (course.teacher_profileUrl) {
      tutorImage = course.teacher_profileUrl
    } else if (course.teacher_profile) {
      tutorImage = host + '/uploads/profiles/' + course.teacher_profile
    } else if (course.teacher_id) {
      try {
        const tRes = await api.get(`/api/teachers/${course.teacher_id}`)
        if (tRes.data && tRes.data.profileUrl) tutorImage = tRes.data.profileUrl
      } catch (e) {
        // ignore - fallback remains
      }
    }

    playlist.value = {
      id: course.id,
      title: course.title,
      description: course.description,
      thumb: course.thumb || '/images/thumb-1.png',
      tutor: {
        name: course.teacher_name || 'Unknown',
        role: course.teacher_email || '',
        image: tutorImage
      },
      videos
    }

    // check subscription if user logged in
    const raw = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    if (raw && token) {
      const user = JSON.parse(raw)
      // If the logged-in user is the teacher of this course, allow immediate access
      if (user.email === course.teacher_email || user.id === course.teacher_id) {
        subscribed.value = true
      } else {
        try {
          const userRes = await api.get(`/api/users/${user.id}/courses`)
          const userCourses = userRes.data.courses || []
          subscribed.value = userCourses.some(c => c.id === course.id)
        } catch (err) {
          console.warn('Could not fetch user subscriptions', err)
        }
      }
    }
  } catch (err) {
    console.error('Error loading course', err)
  } finally {
    loading.value = false
  }
})

async function handleSubscribe() {
  const raw = localStorage.getItem('user')
  const token = localStorage.getItem('token')
  if (!raw || !token) return window.location.href = '/#/login'
  const user = JSON.parse(raw)
  try {
  await api.post(`/api/users/${user.id}/courses`, { course_id: playlist.value.id })
    subscribed.value = true
    // optionally refetch videos or user courses
  } catch (err) {
    console.error('Subscribe error', err)
    alert(err.response?.data?.message || 'Subscription failed')
  }
}

function goToSubscribe() {
  const id = playlist.value?.id
  if (!id) return
  // navigate to subscribe route
  router.push({ name: 'subscribe', params: { id } })
}
</script>

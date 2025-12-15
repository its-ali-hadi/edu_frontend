<template>
  <!-- watch video section -->
  <section class="watch-video" v-if="video">
    <div class="video-details">
      <video
        :src="video.src"
        class="video"
        :poster="video.poster"
        controls
        ></video>
        <!-- autoplay -->
      <h3 class="title">{{ video.title }}</h3>
      <div class="info">
        <p><i class="fas fa-calendar"></i><span>{{ formatDate(video.date) }}</span></p>
        <p><i class="fas fa-heart"></i><span>{{ video.likes }} likes</span></p>
      </div>

      <div class="tutor">
        <img :src="video.tutor.image" :alt="video.tutor.name" />
        <div>
          <h3>{{ video.tutor.name }}</h3>
          <span>{{ video.tutor.role }}</span>
        </div>
      </div>

      <form @submit.prevent class="flex">
        <RouterLink :to="`/courses/${video.playlistId}`" class="inline-btn">
          view course
        </RouterLink>
        <button type="button" @click="likeVideo" :class="{ liked: liked }">
          <i :class="liked ? 'fas fa-heart' : 'far fa-heart'"></i>
          <span>{{ liked ? 'unlike' : 'like' }}</span>
        </button>
      </form>

      <div class="description">
        <p>{{ video.longDesc }}</p>
      </div>
    </div>
  </section>

  <!-- comments section -->
  <section class="comments">
    <h1 class="heading">add a comment</h1>
    <form @submit.prevent="addComment" class="add-comment">
      <h3>add title</h3>
      <textarea
        v-model="newComment"
        required
        placeholder="write your comment..."
        maxlength="1000"
        cols="30"
        rows="5"
      ></textarea>
      <input type="submit" value="add comment" class="inline-btn" />
    </form>

    <h1 class="heading">{{ comments.length }} comments</h1>
    <div class="show-comments">
      <div class="box" v-for="comment in comments" :key="comment.id">
        <div class="user">
          <img :src="comment.user.image" :alt="comment.user.name" />
          <div>
            <h3>{{ comment.user.name }}</h3>
            <span>{{ comment.date }}</span>
          </div>
        </div>
        <div v-if="editingId === comment.id">
          <textarea v-model="editingText" rows="3" cols="30" class="edit-text"></textarea>
          <div class="flex-btn" style="margin-top: .5rem;">
            <button type="button" class="inline-option-btn" @click="saveEdit(comment)">save</button>
            <button type="button" class="inline-delete-btn" @click="cancelEdit">cancel</button>
          </div>
        </div>
        <p v-else class="text">{{ comment.text }}</p>
        <form v-if="comment.canEdit" @submit.prevent class="flex-btn">
          <button type="button" class="inline-option-btn" @click="startEdit(comment)">edit comment</button>
          <button type="button" class="inline-delete-btn" @click="deleteComment(comment)">delete comment</button>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../../api'

const video = ref(null)
const comments = ref([])
const newComment = ref('')
const liked = ref(false)
const editingId = ref(null)
const editingText = ref('')

// بيانات تجريبية
// default sample (kept for fallback)
const sampleVideo = {
  id: 1,
  playlistId: 10,
  src: '/images/vid-1.mp4',
  poster: '/images/post-1-1.png',
  title: 'complete HTML tutorial (part 01)',
  date: '15-9-2025',
  likes: 45,
  tutor: {
    name: 'Saad Al-Hilli',
    role: 'developer',
    image: '/images/pic-2.jpg'
  },
  shortDesc: 'Habeeb omk mateqbal men ahacheek, roohy m3aligaaa beek....',
  longDesc:
    'Lorem ipsum dolor, sit amet consectetur adipisicing elit. Neque adipisci illo corporis eum explicabo numquam...'
}

const sampleComments = [
  {
    id: 1,
    user: { name: 'Ali Kadhum', image: '/images/pic-1.jpg' },
    date: '16-9-2025',
    text: 'this is comment from Ali Kadhum',
    canEdit: false
  },
  {
    id: 2,
    user: { name: 'Ali Kadhum', image: '/images/pic-6.jpg' },
    date: '16-9-2025',
    text: "u saved my life twice with this course, Omer is a king and i'm gay",
    canEdit: false
  }
  // أضف المزيد إذا أردت
]

async function likeVideo() {
  const token = localStorage.getItem('token')
  if (!token) return window.location.href = '/#/login'
  try {
  const res = await api.post(`/api/videos/${video.value.id}/like`, {})
    video.value.likes = res.data.likes
    liked.value = !!res.data.liked
  } catch (err) {
    console.error('Like toggle error', err)
    alert(err.response?.data?.message || 'Like action failed')
  }
}

async function addComment() {
  const token = localStorage.getItem('token')
  if (!token) return window.location.href = '/#/login'
  if (!newComment.value.trim()) return
  try {
    const res = await api.post(`/api/videos/${video.value.id}/comments`, { content: newComment.value })
    comments.value.unshift(res.data)
    newComment.value = ''
  } catch (err) {
    console.error('Add comment error', err)
    alert(err.response?.data?.message || 'Failed to add comment')
  }
}

function startEdit(c) {
  editingId.value = c.id
  editingText.value = c.text
}

function cancelEdit() {
  editingId.value = null
  editingText.value = ''
}

async function saveEdit(c) {
  const token = localStorage.getItem('token')
  if (!token) return window.location.href = '/#/login'
  if (!editingText.value.trim()) return
  try {
    await api.put(`/api/comments/${c.id}`, { content: editingText.value })
    const idx = comments.value.findIndex(x => x.id === c.id)
    if (idx !== -1) {
      comments.value[idx].text = editingText.value
    }
    cancelEdit()
  } catch (err) {
    console.error('Edit comment error', err)
    alert(err.response?.data?.message || 'Failed to edit comment')
  }
}

async function deleteComment(c) {
  const token = localStorage.getItem('token')
  if (!token) return window.location.href = '/#/login'
  if (!confirm('Delete this comment?')) return
  try {
    await api.delete(`/api/comments/${c.id}`)
    comments.value = comments.value.filter(x => x.id !== c.id)
  } catch (err) {
    console.error('Delete comment error', err)
    alert(err.response?.data?.message || 'Failed to delete comment')
  }
}

onMounted(() => {
  // حاول جلب بيانات الفيديو الحقيقية
  const route = useRoute()
  video.value = sampleVideo
  comments.value = []
  ;(async () => {
    try {
  const resVideo = await api.get(`/api/videos/${route.params.id}`)
      const data = resVideo.data
    const host = import.meta.env.VITE_API_BASE || window.location.protocol + '//' + window.location.hostname + ':3000'
      video.value = {
        id: data.id,
        playlistId: data.course_id || data.courseId || null,
        src: data.videoUrl || data.src || (data.filename ? `/uploads/videos/${data.filename}` : ''),
        poster: data.thumbnailUrl || data.poster || '',
        title: data.title || '',
  date: data.created_at || '',
    likes: data.likes || 0,
        tutor: {
          name: data.teacher_name || '',
          role: data.teacher_email || '',
            image: data.teacher_profileUrl ? data.teacher_profileUrl : (data.teacher_profile ? host + '/uploads/profiles/' + data.teacher_profile : '/images/pic-2.jpg')
        },
        shortDesc: data.description || '',
        longDesc: data.description || ''
      }
    } catch (err) {
      console.error('Error fetching video:', err)
    }
    try {
      const resComments = await api.get(`/api/videos/${route.params.id}/comments`)
      comments.value = Array.isArray(resComments.data) ? resComments.data : []
    } catch (e) {
      comments.value = []
    }
    // fetch liked state for current user if token present
    const token = localStorage.getItem('token')
    if (token) {
      try {
  const likedRes = await api.get(`/api/videos/${route.params.id}/liked`)
        liked.value = !!likedRes.data.liked
      } catch (e) {
        // if endpoint not available or error, ignore
      }
    }
  })()
})

function formatDate(input) {
  if (!input) return ''
  // Try native Date first
  const d = new Date(input)
  if (!isNaN(d)) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
  // Fallback: try to parse common DD-MM-YYYY or D-M-YYYY stringذs
  const parts = String(input).split(/[^0-9]+/).filter(Boolean)
  if (parts.length >= 3) {
    // assume day-month-year
    const [p1, p2, p3] = parts
    // if first part looks like year, handle Y-M-D
    if (p1.length === 4) return `${p1}-${String(p2).padStart(2,'0')}-${String(p3).padStart(2,'0')}`
    return `${String(p3).padStart(4,'0')}-${String(p2).padStart(2,'0')}-${String(p1).padStart(2,'0')}`
  }
  return input
}
</script>
<style scoped>
.comments {
  margin-top: 2rem;
}

.comments .heading {
  font-size: 1.8rem;
  margin-bottom: 1rem;
  color: #333;
}

.add-comment {
  background: #f9f9f9;
  padding: 1rem;
  border-radius: 6px;
  margin-bottom: 2rem;
}

.add-comment h3 {
  margin-bottom: 0.5rem;
  font-size: 1.2rem;
}

.add-comment textarea {
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  resize: vertical;
  font-size: 1rem;
  margin-bottom: 1rem;
}

.add-comment .inline-btn {
  background: #3498db;
  color: #fff;
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
}

.add-comment .inline-btn:hover {
  background: #2980b9;
}

.show-comments {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.show-comments .box {
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 1rem;
}

.show-comments .user {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 0.5rem;
}

.show-comments .user img {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  object-fit: cover;
}

.show-comments .user h3 {
  font-size: 1rem;
  margin: 0;
}

.show-comments .user span {
  font-size: 0.85rem;
  color: #777;
}

.show-comments .text {
  font-size: 0.95rem;
  margin-bottom: 0.8rem;
  line-height: 1.4;
}

.flex-btn {
  display: flex;
  gap: 0.5rem;
}

.inline-option-btn,
.inline-delete-btn {
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}

.inline-option-btn {
  background: #f1c40f;
  color: #fff;
}

.inline-option-btn:hover {
  background: #d4ac0d;
}

.inline-delete-btn {
  background: #e74c3c;
  color: #fff;
}

.inline-delete-btn:hover {
  background: #c0392b;
}

/* 🌙 الوضع الداكن */
body.dark .comments .heading {
  color: #eee;
}

body.dark .add-comment {
  background: #222;
}

body.dark .add-comment textarea {
  background: #333;
  color: #eee;
  border-color: #555;
}

body.dark .show-comments .box {
  background: #222;
  border-color: #444;
}

body.dark .show-comments .user span {
  color: #aaa;
}

body.dark .show-comments .text {
  color: #ddd;
}
body.dark .show-comments .user h3 {
    color: #eee;
}
</style>

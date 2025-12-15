<template>
    <div :class="['side-bar', { active: isActive }]">

    <div class="close-side-bar">
        <i class="fas fa-times"></i>
    </div>
    <div class="profile">
        <img :src="profileSrc" alt="" v-if="profileSrc" @error="onImgError" />
        <img src="/images/pic-1.jpg" alt="" v-else />
        <h3>{{ userName || 'Guest' }}</h3>
    <span v-if="userName">{{ roleLabel }}</span>
    <RouterLink v-if="userName" to="/profile" class="btn">View Profile</RouterLink>
    <!-- If user is admin show admin dashboard, else if teacher show teacher dashboard -->
    <RouterLink v-if="isAdmin" to="/admin-dashboard" class="btn option-btn">View Dashboard</RouterLink>
    <RouterLink v-else-if="roleLabel === 'teacher'" to="/teacher-dashboard" class="btn option-btn">View Dashboard</RouterLink>
    </div>

    <nav class="navbar">
        <RouterLink to="/"><i class="fas fa-home"></i><span>home</span></RouterLink>
        <RouterLink to="/about"><i class="fas fa-question"></i><span>about us</span></RouterLink>
        <RouterLink to="/courses"><i class="fas fa-graduation-cap"></i><span>courses</span></RouterLink>
        <RouterLink to="/teachers"><i class="fas fa-chalkboard-user"></i><span>teachers</span></RouterLink>
        <RouterLink to="/contact"><i class="fas fa-headset"></i><span>contact us</span></RouterLink>
    </nav>

</div>
</template>


<script setup>
import { ref, computed, onMounted, defineProps } from 'vue'
import api, { API_BASE } from '../../api'

const props = defineProps({ isActive: Boolean })

const user = ref(null)
const userName = ref('')
const profileSrc = ref('')
const roleLabel = ref('')

const backendHost = import.meta.env.VITE_API_BASE || window.location.protocol + '//' + window.location.hostname + ':3000'
const adminEmailEnv = import.meta.env.VITE_ADMIN_EMAIL || 'admin@example.com'

// computed flag used by the template to show admin dashboard link
const isAdmin = computed(() => {
    if (!user.value) return false
    if (user.value.role === 'admin') return true
    if (user.value.email && user.value.email === adminEmailEnv) return true
    return false
})

onMounted(async () => {
    try {
        const raw = localStorage.getItem('user')
        if (raw) {
            user.value = JSON.parse(raw)
            userName.value = user.value.name || ''
            roleLabel.value = (user.value.role === 'teacher') ? 'teacher' : 'student'
            console.log('User profile data:', user.value)
            // prefer profileUrl, then profile filename, otherwise try to fetch public user info
            if (user.value.profileUrl) {
                profileSrc.value = user.value.profileUrl
            } else if (user.value.profile) {
                profileSrc.value = backendHost + '/uploads/profiles/' + user.value.profile
            } else if (user.value.id) {
                try {
                    const res = await api.get('/api/users/' + user.value.id)
                    const u = res.data
                    if (u.profileUrl) profileSrc.value = u.profileUrl
                    else if (u.profile) profileSrc.value = backendHost + '/uploads/profiles/' + u.profile
                    else profileSrc.value = `${API_BASE}/api/users/${user.value.id}/photo`
                    // update localStorage so next loads have profile info
                    const updated = Object.assign({}, user.value, { profile: u.profile, profileUrl: u.profileUrl })
                    localStorage.setItem('user', JSON.stringify(updated))
                } catch (err) {
                    console.warn('Could not fetch user public info', err)
                }
            }
        }
    } catch (e) {
        console.log(e)
    }
})

function onImgError (e) {
    const el = e.target
    el.onerror = null
    el.src = '/images/pic-1.jpg'
}
</script>
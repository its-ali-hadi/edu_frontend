<template>
    <header class="header">
        <section class="flex">
            <a href="home.html" class="logo">Educa.</a>

            <form action="" method="post" class="search-form">
                <input type="text" name="search_box" placeholder="search courses..." required maxlength="100">
                <button type="submit" class="fas fa-search" name="search_box"></button>
            </form>

            <div class="icons">
                <div id="menu-btn" class="fas fa-bars" @click="$emit('toggle')"></div>
                <div id="search-btn" class="fas fa-search"></div>
                <div @click="toggleProfile" class="fas fa-user"></div>
                <div id="toggle-btn" class="fas fa-sun" @click="$emit('dark')"></div>
            </div>

            <div class="profile" ref="profile">
                <img :src="displayProfileSrc" alt="" v-if="isLogged" @error="onImgError" />
                <h3 v-if="isLogged">{{ userName }}</h3>
                <span v-if="isLogged">{{ roleLabel }}</span>
                <RouterLink v-if="isLogged" to="/profile" class="btn">View Profile</RouterLink>

                <div class="flex-btn" v-else>
                    <RouterLink to="/login" class="option-btn">login</RouterLink>
                    <RouterLink to="/register" class="option-btn">register</RouterLink>
                </div>
            </div>
        </section>
    </header>
</template>


<script setup>
import { ref, onMounted, computed } from 'vue'
import api, { API_BASE } from '../../api'

const profile = ref(null)
const isLogged = ref(false)
const userName = ref('')
const profileSrc = ref('')
const roleLabel = ref('')
const userId = (localStorage.getItem('user') && JSON.parse(localStorage.getItem('user')).id) || null

const backendHost = import.meta.env.VITE_API_BASE || window.location.protocol + '//' + window.location.hostname + ':3000'

const displayProfileSrc = computed(() => {
    if (profileSrc.value) return profileSrc.value
    if (userId) return `${API_BASE}/api/users/${userId}/photo`
    return '/images/pic-1.jpg'
})

onMounted(async () => {
    try {
        const raw = localStorage.getItem('user')
        if (raw) {
            const user = JSON.parse(raw)
            isLogged.value = true
            userName.value = user.name || ''
            roleLabel.value = (user.role === 'teacher') ? 'teacher' : 'student'
            if (user.profileUrl) profileSrc.value = user.profileUrl
            else if (user.profile) profileSrc.value = backendHost + '/uploads/profiles/' + user.profile
            else if (user.id) {
                try {
                    const res = await api.get('/api/users/' + user.id)
                    const u = res.data
                    if (u.profileUrl) profileSrc.value = u.profileUrl
                    else if (u.profile) profileSrc.value = backendHost + '/uploads/profiles/' + u.profile
                    const updated = Object.assign({}, user, { profile: u.profile, profileUrl: u.profileUrl })
                    localStorage.setItem('user', JSON.stringify(updated))
                } catch (err) {
                    // ignore public fetch error
                }
            }
        }
    } catch (e) {
        // ignore
    }
})

function toggleProfile() {
    if (profile.value) profile.value.classList.toggle('active')
}

function onImgError (e) {
    const el = e.target
    el.onerror = null
    el.src = '/images/pic-1.jpg'
}

</script>
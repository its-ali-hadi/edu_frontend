<template>
    <section class="form-container">
        <form @submit.prevent="onRegister" class="register-form" enctype="multipart/form-data">
            <h3>register now</h3>

            <label>your name <span>*</span></label>
            <input v-model="name" type="text" placeholder="enter your name" required maxlength="50" class="box" />

            <label>your email <span>*</span></label>
            <input v-model="email" type="email" placeholder="enter your email" required maxlength="50" class="box" />

            <label>your password <span>*</span></label>
            <input v-model="password" type="password" placeholder="enter your password" required maxlength="200" class="box" autocomplete="new-password" />

            <label>confirm password <span>*</span></label>
            <input v-model="confirmPassword" type="password" placeholder="confirm your password" required maxlength="200" class="box" autocomplete="new-password" />

            <label>profile image (optional)</label>
            <input @change="onFileChange" type="file" accept="image/*" class="box" />

            <button class="btn" :disabled="loading">{{ loading ? 'Registering...' : 'Register' }}</button>

            <p v-if="error" class="error">{{ error }}</p>
            <p v-if="success" class="success">{{ success }}</p>
        </form>
    </section>
</template>

<script setup>
import { ref } from 'vue'
import api from '../../api'
import { useRouter } from 'vue-router'

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const file = ref(null)
const loading = ref(false)
const error = ref(null)
const success = ref(null)
const router = useRouter()

function onFileChange(e) {
    file.value = e.target.files[0]
}

async function onRegister() {
    error.value = null
    success.value = null
    if (password.value !== confirmPassword.value) {
        error.value = 'Passwords do not match'
        return
    }
    loading.value = true
    try {
        // send as FormData to support image (optional)
        const form = new FormData()
        form.append('name', name.value)
        form.append('email', email.value)
        form.append('password', password.value)
        if (file.value) form.append('profile', file.value)

    await api.post('/api/users/register', form, { headers: { 'Content-Type': 'multipart/form-data' } })
        success.value = 'Registered successfully. Redirecting to login...'
        setTimeout(() => {
            router.push('/login')
        }, 900)
    } catch (e) {
        error.value = e.response?.data?.message || e.message || 'Registration failed'
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.form-container {
    max-width: 520px;
    margin: 48px auto;
    padding: 24px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 6px 20px rgba(0,0,0,0.08);
}
.register-form h3 { text-align:center; margin-bottom:12px }
.box { width:100%; padding:10px 12px; margin-bottom:12px; border:1px solid #ddd; border-radius:6px }
.btn { width:100%; padding:10px 12px; background:#28a745; color:#fff; border:none; border-radius:6px }
.error { color: #c00; margin-top:8px; text-align:center }
.success { color: #090; margin-top:8px; text-align:center }
</style>
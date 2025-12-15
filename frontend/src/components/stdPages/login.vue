<template>
    <section class="form-container">
        <form @submit.prevent="onSubmit" class="login-form">
            <h3>login now</h3>

            <label>your email <span>*</span></label>
            <input v-model="email" type="email" placeholder="enter your email" required maxlength="50" class="box" />

            <label>your password <span>*</span></label>
            <input v-model="password" type="password" placeholder="enter your password" required maxlength="200" class="box" autocomplete="current-password" />

            <button class="btn" :disabled="loading">{{ loading ? 'Logging in...' : 'Login' }}</button>

            <p v-if="error" class="error">{{ error }}</p>
        </form>
    </section>
</template>

<script setup>
import { ref } from 'vue'
import api from '../../api'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref(null)
const router = useRouter()

async function onSubmit() {
    error.value = null
    loading.value = true
    try {
    const res = await api.post('/api/auth/login', {
            email: email.value,
            password: password.value,
        })
        const { token, user } = res.data
        // حفظ التوكن ومعلومات المستخدم
        localStorage.setItem('token', token)
        localStorage.setItem('role', user.role)
        localStorage.setItem('user', JSON.stringify(user))

        // إعادة التوجيه حسب الدور
        if (user.role === 'teacher') {
            await router.push('/teachers')
        } else if (user.role === 'student') {
            await router.push('/')
        } else {
            await router.push('/')
        }
    } catch (e) {
        error.value = e.response?.data?.message || e.message || 'Login failed'
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.form-container {
    max-width: 420px;
    margin: 48px auto;
    padding: 24px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 6px 20px rgba(0,0,0,0.08);
}
.login-form h3 {
    margin-bottom: 16px;
    text-align: center;
}
.box {
    width: 100%;
    padding: 10px 12px;
    margin-bottom: 12px;
    border: 1px solid #ddd;
    border-radius: 6px;
}
.btn {
    width: 100%;
    padding: 10px 12px;
    background: #007bff;
    color: #fff;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}
.btn[disabled] { opacity: 0.7; cursor: not-allowed }
.error { color: red; margin-top: 10px; text-align: center }
</style>
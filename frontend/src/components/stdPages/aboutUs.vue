<template>
   <section class="about">
    <div class="row">
        <div class="image">
            <img src="/images/about-img.svg" alt="">
        </div>

        <div class="content">
            <h3>why choose us?</h3>
            <p>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Officiis iusto earum eum harum, totam quo quisquam porro eveniet unde atque.</p>
            <a href="courses.html" class="inline-btn">our courses</a>
        </div>


    </div>

    <div class="box-container">

            <div class="box">
                <i class="fas fa-graduation-cap"></i>
                <div>
                    <h3>{{ stats.coursesDisplay }}</h3>
                    <span>online courses</span>
                </div>
            </div>

        <div class="box">
            <i class="fas fa-user-graduate"></i>
            <div>
                <h3>{{ stats.usersDisplay }}</h3>
                <span>brilliants students</span>
            </div>
        </div>

        <div class="box">
            <i class="fas fa-chalkboard-user"></i>
            <div>
                <h3>{{ stats.teachersDisplay }}</h3>
                <span>expert teachers</span>
            </div>
        </div>

        <div class="box">
            <i class="fas fa-briefcase"></i>
            <div>
                <h3>96%</h3>
                <span>job placement</span>
            </div>
        </div>

    </div>
</section>
<!-- about section ends  -->



<!-- reviews section starts  -->
<section class="reviews">
    <h1 class="heading">student's reviews</h1>

    <div class="box-container">
        <div class="box">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi molestiae molestias eos tenetur eligendi optio sint, eaque pariatur officia dignissimos?</p>
            <div class="user">
                <img src="/images/pic-2.jpg" alt="">
                <h3>Saadia Khatoon</h3>
                <div class="stars">
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star-half-alt"></i>
                </div>
            </div>
        </div>

        <div class="box">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi molestiae molestias eos tenetur eligendi optio sint, eaque pariatur officia dignissimos?</p>
            <div class="user">
                <img src="/images/pic-3.jpg" alt="">
                <h3>Saadia Khatoon</h3>
                <div class="stars">
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star-half-alt"></i>
                </div>
            </div>
        </div>

        <div class="box">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi molestiae molestias eos tenetur eligendi optio sint, eaque pariatur officia dignissimos?</p>
            <div class="user">
                <img src="/images/pic-4.jpg" alt="">
                <h3>Saadia Khatoon</h3>
                <div class="stars">
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star-half-alt"></i>
                </div>
            </div>
        </div>

        <div class="box">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi molestiae molestias eos tenetur eligendi optio sint, eaque pariatur officia dignissimos?</p>
            <div class="user">
                <img src="/images/pic-5.jpg" alt="">
                <h3>Saadia Khatoon</h3>
                <div class="stars">
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star-half-alt"></i>
                </div>
            </div>
        </div>

        <div class="box">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi molestiae molestias eos tenetur eligendi optio sint, eaque pariatur officia dignissimos?</p>
            <div class="user">
                <img src="/images/pic-6.jpg" alt="">
                <h3>Saadia Khatoon</h3>
                <div class="stars">
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star-half-alt"></i>
                </div>
            </div>
        </div>

        <div class="box">
            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi molestiae molestias eos tenetur eligendi optio sint, eaque pariatur officia dignissimos?</p>
            <div class="user">
                <img src="/images/pic-7.jpg" alt="">
                <h3>Saadia Khatoon</h3>
                <div class="stars">
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star-half-alt"></i>
                </div>
            </div>
        </div>

       
    </div>

</section> 
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../api'

const stats = ref({ courses: 0, teachers: 0, users: 0, videos: 0, coursesDisplay: '+0', teachersDisplay: '+0', usersDisplay: '+0' })

function formatCount(n) {
    if (n >= 1000000) return '+' + Math.floor(n / 1000000) + 'M'
    if (n >= 1000) return '+' + Math.floor(n / 1000) + 'k'
    return '+' + n
}

onMounted(async () => {
    try {
        const res = await api.get('/api/stats')
        const s = res.data || {}
        stats.value.courses = s.courses || 0
        stats.value.teachers = s.teachers || 0
        stats.value.users = s.users || 0
        stats.value.videos = s.videos || 0
        stats.value.coursesDisplay = formatCount(stats.value.courses)
        stats.value.teachersDisplay = formatCount(stats.value.teachers)
        stats.value.usersDisplay = formatCount(stats.value.users)
    } catch (err) {
        console.warn('Could not fetch stats', err)
    }
})
</script>
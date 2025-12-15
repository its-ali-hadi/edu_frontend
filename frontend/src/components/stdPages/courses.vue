<template>
  <section class="courses">
    <h1 class="heading">our courses</h1>
    <div class="box-container">
  <div class="box" v-for="course in courses" :key="course.id">
        <div class="tutor">
          <img :src="course.tutorImg" alt="" />
          <div>
            <h3>{{ course.tutorName }}</h3>
            <span>{{ course.date }}</span>
          </div>
        </div>
        <img :src="course.thumb" class="thumb" alt="" />
        <h3 class="title">{{ course.title }}</h3>
  <RouterLink :to="`/courses/${course.id}`" class="inline-btn">View playlist</RouterLink>
      </div>
    </div>
    <div class="more-btn">
      <RouterLink to="/courses" class="inline-option-btn">View More</RouterLink>
    </div>
  </section>
</template>

<script setup>
import api from '../../api'
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';

const courses = ref([])

onMounted(async () => {
  try {
  const res = await api.get('/api/courses')
  // backend returns courses with teacher_name and teacher_email
  const host = import.meta.env.VITE_API_BASE || window.location.protocol + '//' + window.location.hostname + ':3000'
    courses.value = res.data.map(c => ({
      id: c.id,
      title: c.title,
      description: c.description,
      tutorName: c.teacher_name || 'Unknown',
      tutorImg: c.teacher_profileUrl ? c.teacher_profileUrl : (c.teacher_profile ? host + '/uploads/profiles/' + c.teacher_profile : '/images/pic-2.jpg'),
      date: c.created_at || '',
      thumb: c.thumb || '/images/thumb-1.png',
    }))
  } catch (err) {
    console.error('Error loading courses', err)
  }
})
  /*
  mounted() {
    axios.get('https://api.example.com/courses')
      .then(response => {
        this.courses = response.data;
      })
      .catch(error => {
        console.error('Error fetching courses:', error);
      });
  },
  */

</script>
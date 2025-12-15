import { createRouter, createWebHistory } from 'vue-router';
import homePage from '../components/stdPages/homePage.vue';
import about from '../components/stdPages/aboutUs.vue';
import courses from '../components/stdPages/courses.vue';
import teachers from '../components/stdPages/teachers.vue';
import teacher from '../components/stdPages/teacher.vue';
import contact from '../components/stdPages/contact.vue';  
import course from '../components/stdPages/course.vue';
import video from '../components/stdPages/video.vue';
import subscribe from '../components/stdPages/subscribe.vue';
import login from '../components/stdPages/login.vue';
import register from '../components/stdPages/register.vue';
import profile from '../components/stdPages/profile.vue';
const routes = [
  { 
    path: '/',
    name :'home', 
    component: homePage 
  },
  { 
    path: '/about', 
    name: 'about', 
    component: about 
  },
  { 
    path: '/courses', 
    name: 'courses', 
    component: courses 
  },
  { 
    path: '/courses/:id', 
    name: 'course', 
    component: course 
  },
  { 
    path: '/courses/:courseId/video/:id', 
    name: 'video', 
    component: video 
  },
  {
    path: '/courses/:id/subscribe',
    name: 'subscribe',
    component: subscribe
  },
  { 
    path: '/teachers', 
    name: 'teachers', 
    component: teachers 
  },
  { 
    path: '/teachers/:id', 
    name: 'teacher', 
    component: teacher 
  },
  { 
    path: '/contact', 
    name: 'contact', 
    component: contact 
  },
  { 
    path: '/login', 
    name: 'login', 
    component: login 
  },
  { 
    path: '/register', 
    name: 'register', 
    component: register 
  },
  { 
    path: '/profile', 
    name: 'profile', 
    component: profile 
  },
  {
    path: '/test',
    name: 'test',
    component: () => import('../components/stdPages/test.vue') // تحميل كسول للمكون
  },
  {
    path: '/teacher-dashboard',
    name: 'teacher-dashboard',
    component: () => import('../components/stdPages/teacherDashboard.vue')
  }
  ,{
    path: '/admin-dashboard',
    name: 'admin-dashboard',
    component: () => import('../components/stdPages/adminDashboard.vue')
  }
  ,{
    path: '/admin/promo',
    name: 'admin-promo',
    component: () => import('../components/stdPages/adminPromoList.vue')
  },
  {
    path: '/admin/promo/create',
    name: 'admin-promo-create',
    component: () => import('../components/stdPages/adminPromoCreate.vue')
  }
  ,{
    path: '/admin/manage',
    name: 'admin-manage',
    component: () => import('../components/stdPages/adminManage.vue')
  }
  ,{
    path: '/admin/teacher/add',
    name: 'admin-teacher-add',
    component: () => import('../components/stdPages/adminAddTeacher.vue')
  }
  ,{
    path: '/admin/admin/add',
    name: 'admin-admin-add',
    component: () => import('../components/stdPages/adminAddAdmin.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // إذا كان فيه موقع محفوظ (مثل زر الرجوع)، يرجع له
    if (savedPosition) {
      return savedPosition
    } else {
      // يرجع لبداية الصفحة
      return { top: 0 }
    }
  },
  linkActiveClass: 'active-link', // Class for active links
  linkExactActiveClass: 'exact-active-link' // Class for exact active links
});

export default router;

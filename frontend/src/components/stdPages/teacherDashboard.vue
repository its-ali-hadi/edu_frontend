<template>
  <div class="teacher-dashboard">
    <h2>Teacher Dashboard</h2>

    <div v-if="!token">
      <p>Please login first. Set your token in localStorage under <code>token</code>.</p>
    </div>

    <div v-else>
      <section class="create-course">
        <h3>Create Course</h3>
        <input v-model="newCourse.title" placeholder="Course title" />
        <input v-model="newCourse.description" placeholder="Course description" />
        <div>
          <label for="newCourseThumb">Course thumbnail (optional)</label>
          <input id="newCourseThumb" type="file" @change="onNewCourseThumbChange" accept="image/*" />
        </div>
        <button @click="createCourse">Create</button>
        <p v-if="courseMessage">{{ courseMessage }}</p>
      </section>

      <section class="upload-video">
        <h3>Upload Video</h3>
        <label for="courseSelect">Select course</label>
        <select id="courseSelect" v-model="selectedCourseId">
          <option disabled value="">-- select a course --</option>
          <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }}</option>
        </select>

        <div>
          <label for="videoFile">Choose video</label>
          <input id="videoFile" ref="videoFileInput" type="file" @change="onFileChange" accept="video/*" />
        </div>
        
        <div>
          <label for="thumbFile">Choose thumbnail (optional)</label>
          <input id="thumbFile" ref="thumbFileInput" type="file" @change="onThumbChange" accept="image/*" />
        </div>

        <input v-model="videoTitle" placeholder="Video title" />
        <input v-model="videoDescription" placeholder="Video description" />

        <button @click="uploadVideo" :disabled="uploading">Upload</button>

        <div v-if="uploading">
          Uploading: {{ progress }}%
        </div>
        <p v-if="uploadMessage">{{ uploadMessage }}</p>
      </section>

      <section class="course-thumb">
        <h3>Set / Change Course Thumbnail</h3>
        <label for="thumbCourseSelect">Select course</label>
        <select id="thumbCourseSelect" v-model="thumbCourseId">
          <option disabled value="">-- select a course --</option>
          <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }} (id: {{ c.id }})</option>
        </select>
        <div>
          <input type="file" @change="onCourseThumbChange" accept="image/*" />
          <button @click="uploadCourseThumb">Upload thumbnail</button>
        </div>
        <p v-if="thumbMessage">{{ thumbMessage }}</p>
      </section>

      <section class="delete-course">
        <h3>Delete Course</h3>
        <label for="deleteCourseSelect">Select course to delete</label>
        <select id="deleteCourseSelect" v-model="selectedCourseIdToDelete">
          <option disabled value="">-- select a course --</option>
          <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.title }} (id: {{ c.id }})</option>
        </select>
        <button @click="deleteCourse">Delete</button>
        <p v-if="deleteMessage">{{ deleteMessage }}</p>
      </section>

      <section class="my-courses">
        <h3>My Courses</h3>
        <ul>
          <li v-for="c in courses" :key="c.id">{{ c.title }} (id: {{ c.id }})</li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script>
import api, { API_BASE } from '../../api';
export default {
  name: 'TeacherDashboard',
  data() {
    return {
      token: localStorage.getItem('token') || '',
      courses: [],
      newCourse: { title: '', description: '' },
      courseMessage: '',
  newCourseThumbFile: null,
      selectedCourseId: '',
      // course thumbnail controls
      thumbCourseId: '',
      courseThumbFile: null,
      thumbMessage: '',
      file: null,
  thumbnailFile: null,
      videoTitle: '',
      videoDescription: '',
      uploading: false,
      progress: 0,
      uploadMessage: ''
      ,selectedCourseIdToDelete: '',
      deleteMessage: ''
    }
  },
  mounted() {
    if (this.token) this.fetchCourses();
  },
  methods: {
    // helper to build full URL when needed
    makeUrl(path) {
      return API_BASE + '/api/' + path.replace(/^\/+/, '')
    },
    async fetchCourses() {
      try {
  const res = await api.get('/api/courses');
        // Filter courses for which the teacher is the owner by comparing email in token? Backend returns teacher_id and teacher_email in courses list.
        // Simpler: keep all and let user choose; but we'll try to filter by email if token has it
        this.courses = res.data.filter(c => c.teacher_email === this.getTokenEmail());
      } catch (err) {
        console.error(err);
        this.courseMessage = 'Failed to fetch courses. Check token and server.';
      }
    },
    getTokenEmail() {
      try {
        const payload = JSON.parse(atob(this.token.split('.')[1]));
        return payload.email;
      } catch (e) {
        return null;
      }
    },
    async createCourse() {
      if (!this.newCourse.title) return this.courseMessage = 'Title required';
      try {
  const res = await api.post('/api/courses', this.newCourse);
        this.courseMessage = 'Course created: ' + res.data.title;
        // refresh
        await this.fetchCourses();
        // if teacher selected a thumbnail during course creation, upload it now
        if (this.newCourseThumbFile) {
          try {
            const fd = new FormData();
            fd.append('thumb', this.newCourseThumbFile);
            await api.post(`/api/courses/${res.data.id}/thumb`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            this.courseMessage += ' (thumbnail uploaded)';
            // refresh after thumb set
            await this.fetchCourses();
          } catch (e) {
            console.error('Thumb upload failed', e);
            this.courseMessage += ' (thumbnail upload failed)';
          }
        }
        this.newCourse.title = '';
        this.newCourse.description = '';
        this.newCourseThumbFile = null;
      } catch (err) {
        console.error(err);
        this.courseMessage = err.response?.data?.message || 'Create failed';
      }
    },
    onNewCourseThumbChange(e) {
      this.newCourseThumbFile = e.target.files[0];
    },
    onFileChange(e) {
      this.file = e.target.files[0];
    },
    onThumbChange(e) {
      this.thumbnailFile = e.target.files[0];
    },
    async uploadVideo() {
      if (!this.selectedCourseId) return this.uploadMessage = 'Select a course first';
      if (!this.file) return this.uploadMessage = 'Choose a video file first';
      this.uploading = true;
      this.progress = 0;
      this.uploadMessage = '';
      try {
        const url = `/api/courses/${this.selectedCourseId}/videos`;
        const fd = new FormData();
        fd.append('video', this.file);
  fd.append('title', this.videoTitle);
  fd.append('description', this.videoDescription);
  if (this.thumbnailFile) fd.append('thumbnail', this.thumbnailFile);
        const res = await api.post(url, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            this.progress = Math.round((e.loaded * 100) / e.total);
          }
        });
        this.uploadMessage = 'Uploaded: ' + res.data.filename;
        // reset
        this.file = null;
        this.videoTitle = '';
        this.videoDescription = '';
  this.$refs.videoFileInput && (this.$refs.videoFileInput.value = null);
  this.$refs.thumbFileInput && (this.$refs.thumbFileInput.value = null);
        await this.fetchCourses();
      } catch (err) {
        console.error(err);
        this.uploadMessage = err.response?.data?.message || 'Upload failed';
      } finally {
        this.uploading = false;
      }
    },

    onCourseThumbChange(e) {
      this.courseThumbFile = e.target.files[0];
    },
    async uploadCourseThumb() {
      if (!this.thumbCourseId) return this.thumbMessage = 'Select a course first';
      if (!this.courseThumbFile) return this.thumbMessage = 'Choose an image file first';
      this.thumbMessage = '';
      try {
        const url = `/api/courses/${this.thumbCourseId}/thumb`;
        const fd = new FormData();
        fd.append('thumb', this.courseThumbFile);
  const res = await api.post(url, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        this.thumbMessage = res.data.message || 'Thumbnail uploaded';
        await this.fetchCourses();
      } catch (err) {
        console.error(err);
        this.thumbMessage = err.response?.data?.message || 'Upload failed';
      }
    },
    async deleteCourse() {
      if (!this.selectedCourseIdToDelete) return this.deleteMessage = 'Select a course to delete';
      if (!confirm('Delete course and all its videos? This cannot be undone.')) return;
      this.deleteMessage = '';
      try {
  const res = await api.delete(`/api/courses/${this.selectedCourseIdToDelete}`);
        this.deleteMessage = res.data.message || 'Deleted';
        await this.fetchCourses();
      } catch (err) {
        console.error(err);
        this.deleteMessage = err.response?.data?.message || 'Delete failed';
      }
    },
  }
}
</script>

<style scoped>
.teacher-dashboard { padding: 20px; }
.create-course, .upload-video { margin-bottom: 20px; }
</style>

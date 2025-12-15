<template>
    <!-- quick select section starts -->
<section class="quick-select">
    <h1 class="heading">quick options</h1>

    <div class="box-container">

        <div class="box">
            <h3 class="title">likes and comments</h3>
            <p>total likes : <span>55</span></p>
            <a href="#" class="inline-btn">View likes</a>
            <p>total comments : <span>11</span></p>
            <a href="#" class="inline-btn">View comments</a>
            <p>saved playlist : <span>8</span></p>
            <a href="#" class="inline-btn">View playlists</a>
        </div>

        <div class="box">
            <h3 class="title">top categories</h3>
            <div class="flex">
                <a href="#"><i class="fas fa-code"></i><span>development</span></a>
                <a href="#"><i class="fas fa-chart-simple"></i><span>business</span></a>
                <a href="#"><i class="fas fa-pen"></i><span>design</span></a>
                <a href="#"><i class="fas fa-chart-line"></i><span>marketing</span></a>
                <a href="#"><i class="fas fa-music"></i><span>music</span></a>
                <a href="#"><i class="fas fa-camera"></i><span>photography</span></a>
                <a href="#"><i class="fas fa-cog"></i><span>software</span></a>
                <a href="#"><i class="fas fa-vial"></i><span>science</span></a>
            </div>
            
        </div>

                <div class="box">
            <h3 class="title">popular topics</h3>
            <div class="flex">
                <a href="#"><i class="fab fa-html5"></i><span>HTML</span></a>
                <a href="#"><i class="fab fa-css3"></i><span>CSS</span></a>
                <a href="#"><i class="fab fa-js"></i><span>javascripts</span></a>
                <a href="#"><i class="fab fa-react"></i><span>react</span></a>
                <a href="#"><i class="fab fa-php"></i><span>PHP</span></a>
                <a href="#"><i class="fab fa-bootstrap"></i><span>bootstrap</span></a>

            </div>
            
        </div>

        <div class="box tutor">
            <h3 class="title">become a tutor</h3>
            <p>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Corrupti expedita voluptatum nesciunt! Dignissimos, sequi blanditiis.</p>
            <a href="register.html" class="inline-btn">get started</a>
        </div>
        


    </div>
</section>
<!-- quick select section ends -->


<!-- courses section starts  -->
<Courses />
</template>

<script setup>
import Courses from './courses.vue';

</script>
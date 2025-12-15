<template>
    
<section class="contact">
    <div class="row">
        <div class="image">
            <img src="/images/contact-img.svg" alt="">
        </div>

        <form action="" method="post">
            <h3>get in touch</h3>
            <input type="text" placeholder="enter your name" name="name" required maxlength="50" class="box">
            <input type="email" placeholder="enter your email" name="email" required maxlength="50" class="box">
            <input type="number" placeholder="enter your number" name="number" required maxlength="50" class="box">
            <textarea name="msg" class="box" placeholder="enter your message" required maxlength="1000" cols="30" rows="100"></textarea>
            <input type="submit" value="send message" class="inline-btn" name="submit">
        </form> 
    </div>

    <div class="box-container">
        <div class="box">
            <i class="fas fa-phone"></i>
            <h3>phone number</h3>
            <a href="tel:123123132">+964785-887-5885</a>
            <a href="tel:123123132">+964785-887-5885</a>
        </div>

        <div class="box">
            <i class="fas fa-envelope"></i>
            <h3>email address</h3>
            <a href="wojehfwoijegh@gmail.com">iws;juehgaiwrehg@gmail.com</a>
            <a href="wojehfwoijegh@gmail.com">iws;juehgaiwrehg@gmail.com</a>
        </div>

        <div class="box">
            <i class="fas fa-map-market-alt"></i>
            <h3>office address</h3>
            <a href="#">flat no.1, a-1 building, baghdad, iraq - 54456</a>
        </div>
    </div>
</section>
</template>
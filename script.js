// DROP EVENTS - Static Backup Script

// Navbar scroll effect
window.addEventListener('scroll', function() {
  var navbar = document.getElementById('navbar');
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Value cards auto-cycle
var valueCards = document.querySelectorAll('.value-card');
var activeValue = 0;
setInterval(function() {
  valueCards.forEach(function(c) { c.classList.remove('active'); });
  if (valueCards[activeValue]) valueCards[activeValue].classList.add('active');
  activeValue = (activeValue + 1) % valueCards.length;
}, 4000);
valueCards.forEach(function(card, i) {
  card.addEventListener('mouseenter', function() {
    valueCards.forEach(function(c) { c.classList.remove('active'); });
    card.classList.add('active');
    activeValue = i;
  });
});

// Slideshow
var slides = document.querySelectorAll('.slide');
var dotsContainer = document.getElementById('slideDots');
var currentSlide = 0;
var slideInterval;

// Create dots
slides.forEach(function(_, i) {
  var dot = document.createElement('div');
  dot.className = 'slide-dot' + (i === 0 ? ' active' : '');
  dot.addEventListener('click', function() { goToSlide(i); });
  dotsContainer.appendChild(dot);
});

function goToSlide(n) {
  slides[currentSlide].classList.remove('active');
  var dots = dotsContainer.querySelectorAll('.slide-dot');
  dots[currentSlide].classList.remove('active');
  currentSlide = (n + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

document.getElementById('nextBtn').addEventListener('click', function() {
  nextSlide();
  resetTimer();
});
document.getElementById('prevBtn').addEventListener('click', function() {
  prevSlide();
  resetTimer();
});

function startTimer() {
  slideInterval = setInterval(nextSlide, 5000);
}
function resetTimer() {
  clearInterval(slideInterval);
  startTimer();
}
startTimer();

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
  anchor.addEventListener('click', function(e) {
    var target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

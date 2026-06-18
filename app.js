/**
 * SuperKids Clinic Website - Interactive Client-Side Script
 * Handles animations, mobile navigation, testimonial carousel, and the interactive booking simulator.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Dynamic Year in Footer
  const footerYear = document.getElementById('current-year');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  // 2. Sticky Header Glassmorphism on Scroll
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('shadow-md', 'backdrop-blur-md', 'bg-white/90');
      header.classList.remove('bg-transparent');
    } else {
      header.classList.remove('shadow-md', 'backdrop-blur-md', 'bg-white/90');
      header.classList.add('bg-transparent');
    }
  });

  // 3. Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuIcon = mobileMenuBtn.querySelector('i');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', !isExpanded);
      
      mobileMenu.classList.toggle('hidden');
      mobileMenu.classList.toggle('flex');
      
      // Toggle icon between bars and times (close)
      if (isExpanded) {
        mobileMenuIcon.classList.remove('fa-times');
        mobileMenuIcon.classList.add('fa-bars');
      } else {
        mobileMenuIcon.classList.remove('fa-bars');
        mobileMenuIcon.classList.add('fa-times');
      }
    });

    // Close menu when clicking links
    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenu.classList.remove('flex');
        mobileMenuIcon.classList.remove('fa-times');
        mobileMenuIcon.classList.add('fa-bars');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Scroll Reveal Animations (using Intersection Observer)
  const revealItems = document.querySelectorAll('.reveal-item');
  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // Animates once
        }
      });
    }, observerOptions);

    revealItems.forEach(item => {
      observer.observe(item);
    });
  } else {
    // Fallback if IntersectionObserver is not supported
    revealItems.forEach(item => {
      item.classList.add('active');
    });
  }

  // 5. Active Navbar Link Highlighting on Scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('nav a[href^="#"]');

  window.addEventListener('scroll', () => {
    let currentSection = '';
    const scrollPosition = window.scrollY + 100; // Offset for sticky navbar

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('text-teal-600', 'font-semibold');
      link.classList.add('text-gray-600');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('text-teal-600', 'font-semibold');
        link.classList.remove('text-gray-600');
      }
    });
  });

  // 6. Testimonial Carousel
  const track = document.querySelector('.testimonial-track');
  const slides = Array.from(document.querySelectorAll('.testimonial-slide'));
  const prevButton = document.getElementById('prev-testimonial-btn');
  const nextButton = document.getElementById('next-testimonial-btn');
  const dotsContainer = document.getElementById('carousel-dots');
  
  if (track && slides.length > 0) {
    let currentIndex = 0;
    let autoPlayTimer = null;
    
    // Create navigation dots
    slides.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.className = `w-3 h-3 rounded-full transition-all duration-300 ${index === 0 ? 'bg-teal-600 w-6' : 'bg-gray-300 hover:bg-gray-400'}`;
      dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
      dot.addEventListener('click', () => {
        goToSlide(index);
        resetAutoPlay();
      });
      dotsContainer.appendChild(dot);
    });
    
    const dots = Array.from(dotsContainer.querySelectorAll('button'));
    
    function updateCarousel() {
      // Move track
      const percentage = -(currentIndex * 100);
      track.style.transform = `translateX(${percentage}%)`;
      
      // Update dots
      dots.forEach((dot, index) => {
        if (index === currentIndex) {
          dot.classList.add('bg-teal-600', 'w-6');
          dot.classList.remove('bg-gray-300');
        } else {
          dot.classList.remove('bg-teal-600', 'w-6');
          dot.classList.add('bg-gray-300');
        }
      });
    }
    
    function goToSlide(index) {
      if (index < 0) {
        currentIndex = slides.length - 1;
      } else if (index >= slides.length) {
        currentIndex = 0;
      } else {
        currentIndex = index;
      }
      updateCarousel();
    }
    
    // Event Listeners for controls
    if (prevButton) {
      prevButton.addEventListener('click', () => {
        goToSlide(currentIndex - 1);
        resetAutoPlay();
      });
    }
    
    if (nextButton) {
      nextButton.addEventListener('click', () => {
        goToSlide(currentIndex + 1);
        resetAutoPlay();
      });
    }
    
    // Auto Play Function
    function startAutoPlay() {
      autoPlayTimer = setInterval(() => {
        goToSlide(currentIndex + 1);
      }, 5000); // Change slide every 5 seconds
    }
    
    function resetAutoPlay() {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        startAutoPlay();
      }
    }
    
    // Pause autoplay on mouse hover
    track.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
    track.addEventListener('mouseleave', startAutoPlay);
    
    // Initial start
    startAutoPlay();
  }

  // 7. Interactive Appointment Booking Form Simulator
  const bookingForm = document.getElementById('appointment-form');
  const successModal = document.getElementById('success-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const bookingLoader = document.getElementById('booking-loader');
  const bookingSubmitBtn = document.getElementById('booking-submit-btn');

  // Set minimum date to today
  const dateInput = document.getElementById('pref-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
  }

  if (bookingForm && successModal) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Perform validation
      const childName = document.getElementById('child-name').value.trim();
      const parentName = document.getElementById('parent-name').value.trim();
      const childAge = document.getElementById('child-age').value;
      const contactPhone = document.getElementById('contact-phone').value.trim();
      const prefDate = document.getElementById('pref-date').value;
      const department = document.getElementById('department').value;
      
      if (!childName || !parentName || !childAge || !contactPhone || !prefDate || !department) {
        alert('Please fill out all required fields.');
        return;
      }

      // Phone validation (10 digits)
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(contactPhone.replace(/[\s-()]/g, ''))) {
        alert('Please enter a valid 10-digit mobile number.');
        return;
      }
      
      // Show loading spinner to simulate clinical scheduling check
      if (bookingSubmitBtn && bookingLoader) {
        bookingSubmitBtn.disabled = true;
        bookingSubmitBtn.classList.add('opacity-50');
        bookingLoader.classList.remove('hidden');
      }

      setTimeout(() => {
        // Generate random Booking ID: SK-2026-XXXX
        const randomID = 'SK-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
        
        // Populate modal data
        document.getElementById('modal-booking-id').textContent = randomID;
        document.getElementById('modal-child-name').textContent = childName;
        document.getElementById('modal-parent-name').textContent = parentName;
        document.getElementById('modal-dept').textContent = department;
        
        // Format Date
        const formattedDate = new Date(prefDate).toLocaleDateString('en-IN', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        document.getElementById('modal-date').textContent = formattedDate;

        // Hide loader
        if (bookingSubmitBtn && bookingLoader) {
          bookingSubmitBtn.disabled = false;
          bookingSubmitBtn.classList.remove('opacity-50');
          bookingLoader.classList.add('hidden');
        }

        // Display Success Modal
        successModal.classList.remove('hidden');
        successModal.classList.add('flex');
        
        // Lock body scrolling when modal is open
        document.body.style.overflow = 'hidden';

        // Reset form
        bookingForm.reset();
      }, 1500); // 1.5 seconds simulator delay
    });

    // Close Modal Handler
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        successModal.classList.add('hidden');
        successModal.classList.remove('flex');
        // Restore body scrolling
        document.body.style.overflow = '';
      });
    }

    // Close Modal on clicking background
    successModal.addEventListener('click', (e) => {
      if (e.target === successModal) {
        successModal.classList.add('hidden');
        successModal.classList.remove('flex');
        document.body.style.overflow = '';
      }
    });
  }

  // 8. Service Grid Interactive Detail Toggle
  const serviceCards = document.querySelectorAll('.service-card');
  serviceCards.forEach(card => {
    const detailBtn = card.querySelector('.service-detail-btn');
    const briefText = card.querySelector('.service-brief');
    const detailedText = card.querySelector('.service-details');
    const btnIcon = detailBtn ? detailBtn.querySelector('i') : null;

    if (detailBtn && briefText && detailedText) {
      detailBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        detailedText.classList.toggle('hidden');
        
        if (detailedText.classList.contains('hidden')) {
          briefText.classList.remove('hidden');
          detailBtn.innerHTML = `Learn More <i class="fas fa-chevron-down ml-1 text-xs transition-transform duration-300"></i>`;
        } else {
          briefText.classList.add('hidden');
          detailBtn.innerHTML = `Show Less <i class="fas fa-chevron-up ml-1 text-xs transition-transform duration-300"></i>`;
        }
      });
    }
  });

  // 9. Floating elements click easter eggs
  const heroBadge = document.querySelector('.hero-badge-interactive');
  if (heroBadge) {
    heroBadge.addEventListener('click', () => {
      // Confetti action simulation or badge bounce
      heroBadge.classList.add('animate-bounce');
      setTimeout(() => {
        heroBadge.classList.remove('animate-bounce');
      }, 1000);
    });
  }
});

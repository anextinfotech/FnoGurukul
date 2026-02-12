document.addEventListener('DOMContentLoaded', () => {
    // 1. QUICKEST ACTIONS: Check URL parameters first
    const urlParams = new URLSearchParams(window.location.search);
    const hasBookCallAction = urlParams.get('action') === 'book-call';
    const hasRegisterAction = urlParams.get('action') === 'register';

    const callModal = document.getElementById('callModal');
    const callForm = document.getElementById('callForm');
    const registerModal = document.getElementById('registerModal');

    // Define populateTimeSlots once for all uses
    function populateTimeSlots() {
        const dateSelect = document.getElementById('callDate');
        const timeSelect = document.getElementById('callTime');

        if (!dateSelect || !timeSelect) return;

        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);

        const formatDate = (date) => date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

        const todayStr = formatDate(now);
        const tomorrowStr = formatDate(tomorrow);

        if (dateSelect.options.length === 0) {
            dateSelect.innerHTML = `
                <option value="${todayStr} (Today)">${todayStr} (Today)</option>
                <option value="${tomorrowStr} (Tomorrow)">${tomorrowStr} (Tomorrow)</option>
            `;
        }

        const isToday = dateSelect.value.includes('(Today)');
        const startHour = 11;
        const endHour = 19;
        const currentHour = now.getHours();

        timeSelect.innerHTML = '<option value="" disabled selected>Select a time slot</option>';

        for (let i = startHour; i < endHour; i++) {
            if (!isToday || i > currentHour) {
                const slotStart = i >= 12 ? (i === 12 ? 12 : i - 12) + ' PM' : i + ' AM';
                const slotEnd = (i + 1) >= 12 ? ((i + 1) === 12 ? 12 : (i + 1) - 12) + ' PM' : (i + 1) + ' AM';
                const slotValue = `${slotStart} - ${slotEnd}`;

                const option = document.createElement('option');
                option.value = slotValue;
                option.textContent = slotValue;
                timeSelect.appendChild(option);
            }
        }

        // If no slots left
        if (timeSelect.options.length === 1) {
            const option = document.createElement('option');
            option.disabled = true;
            option.textContent = isToday ? "No slots available today. Please select tomorrow." : "No slots available.";
            timeSelect.appendChild(option);
        }
    }

    if (hasBookCallAction && callModal && callForm) {
        callModal.classList.add('active');
        populateTimeSlots();
    }

    // Open registration modal if URL has ?action=register
    if (hasRegisterAction && registerModal) {
        registerModal.classList.add('active');
        document.body.classList.add('modal-open');
    }

    // Navbar Hamburger Logic
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when a link is clicked
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // FAQ Accordion Logic
    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length > 0) {
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            const answer = item.querySelector('.faq-answer');

            if (question && answer) {
                question.addEventListener('click', () => {
                    const isActive = item.classList.contains('active');

                    // Close all other items
                    faqItems.forEach(otherItem => {
                        otherItem.classList.remove('active');
                        const otherAnswer = otherItem.querySelector('.faq-answer');
                        if (otherAnswer) otherAnswer.style.maxHeight = null;
                    });

                    // Toggle current item
                    if (!isActive) {
                        item.classList.add('active');
                        answer.style.maxHeight = answer.scrollHeight + "px";
                    }
                });
            }
        });
    }

    // Modal Helper Functions
    function openModal(modalEl) {
        if (!modalEl) return;
        modalEl.classList.add('active');
        document.body.classList.add('modal-open');
    }

    function closeModal(modalEl) {
        if (!modalEl) return;
        modalEl.classList.remove('active');
        document.body.classList.remove('modal-open');
    }

    // Modal Logic
    const modal = registerModal || document.getElementById('registerModal');
    const closeBtn = document.querySelector('.close-modal');

    if (modal && closeBtn) {
        // Select all buttons that should trigger the modal
        const ctaButtons = document.querySelectorAll('a.btn-primary:not([href="about-instructor"]):not([download]):not([href*="calendly"]):not(.trigger-call-modal), .btn-glow, a.btn-login');

        ctaButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Only prevent default if it's a link with # or empty href, or explicitly meant to open modal
                if (btn.tagName === 'A') e.preventDefault();
                const newUrl = new URL(window.location.href);
                newUrl.searchParams.set('action', 'register');
                window.history.pushState({}, '', newUrl);
                openModal(modal);
            });
        });

        closeBtn.addEventListener('click', () => {
            closeModal(modal);
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete('action');
            window.history.pushState({}, '', newUrl);
            const errorMsg = document.getElementById('formErrorMessage');
            if (errorMsg) errorMsg.style.display = 'none';
        });

        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal);
                const newUrl = new URL(window.location.href);
                newUrl.searchParams.delete('action');
                window.history.pushState({}, '', newUrl);
                const errorMsg = document.getElementById('formErrorMessage');
                if (errorMsg) errorMsg.style.display = 'none';
            }
        });

        // Auto-open Modal on Page Load (after 8 seconds - let them read first)
        setTimeout(() => {
            if (modal && !modal.classList.contains('active') && !hasBookCallAction && !hasRegisterAction && !sessionStorage.getItem('modalShown')) {
                openModal(modal);
                sessionStorage.setItem('modalShown', 'true');
            }
        }, 8000);
    }

    // Form Submission & Data Handling
    const form = document.getElementById('regForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('button');
            const originalText = btn.innerHTML;

            // Capture Form Data
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const phoneInput = document.getElementById('phone');
            const experienceInput = document.getElementById('experience');
            const capitalInput = document.getElementById('capital');
            const goalInput = document.getElementById('goal');

            const name = nameInput ? nameInput.value.trim() : '';
            const email = emailInput ? emailInput.value.trim() : '';
            const phone = phoneInput ? phoneInput.value.trim() : '';
            const experience = experienceInput ? experienceInput.value : '';
            const capital = capitalInput ? capitalInput.value : '';
            const goal = goalInput ? goalInput.value : '';

            const errorMsg = document.getElementById('formErrorMessage');

            // Validation Logic
            const phoneRegex = /^\d{10}$/;
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!phoneRegex.test(phone)) {
                if (errorMsg) {
                    errorMsg.textContent = "Phone number must be exactly 10 digits.";
                    errorMsg.style.display = 'block';
                }
                return;
            }

            if (!emailRegex.test(email)) {
                if (errorMsg) {
                    errorMsg.textContent = "Please enter a valid email address (e.g., user@gmail.com).";
                    errorMsg.style.display = 'block';
                }
                return;
            }

            // Clear error message if validation passes
            if (errorMsg) errorMsg.style.display = 'none';

            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Booking...';

            // Send data to PHP backend
            fetch('register.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, phone, experience, capital, goal })
            })
                .then(response => response.json())
                .then(data => {
                    if (data.status === 'success') {
                        btn.innerHTML = '<i class="fa-solid fa-check"></i> Spot Booked!';
                        btn.style.background = '#10b981'; // Success Green

                        // Show Success Message in Modal
                        const modalHeader = document.querySelector('.modal-header');
                        const successMsg = document.getElementById('successMessage');

                        if (modalHeader) modalHeader.style.display = 'none';
                        form.style.display = 'none';
                        if (successMsg) successMsg.style.display = 'block';

                        setTimeout(() => {
                            const modal = document.getElementById('registerModal');
                            if (modal) modal.classList.remove('active');

                            // Reset Modal State after transition
                            setTimeout(() => {
                                form.reset();
                                btn.innerHTML = originalText;
                                btn.style.background = ''; // Reset

                                form.style.display = 'block';
                                if (modalHeader) modalHeader.style.display = 'block';
                                if (successMsg) successMsg.style.display = 'none';
                            }, 300);
                        }, 5000); // Show for 5 seconds
                    } else {
                        throw new Error(data.message || 'Submission failed');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    if (errorMsg) {
                        errorMsg.textContent = "Something went wrong. Please try again.";
                        errorMsg.style.display = 'block';
                    }
                    btn.innerHTML = originalText;
                });
        });
    }

    // Contact Form Handling
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const btn = this.querySelector('button');
            const originalText = btn.innerText;

            // Collect Form Data
            const formData = {
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                email: document.getElementById('email').value,
                subject: document.getElementById('subject').value,
                message: document.getElementById('message').value
            };

            // UI Feedback
            btn.innerText = 'Sending...';

            fetch('contact.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            })
                .then(response => response.json())
                .then(data => {
                    if (data.status === 'success') {
                        btn.innerText = 'Message Sent!';
                        btn.style.background = '#10b981';
                        setTimeout(() => {
                            this.reset();
                            btn.innerText = originalText;
                            btn.style.background = '';
                        }, 2000);
                    } else {
                        throw new Error(data.message);
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    btn.innerText = 'Error! Try Again';
                    btn.style.background = '#ef4444';
                    setTimeout(() => {
                        btn.innerText = originalText;
                        btn.style.background = '';
                    }, 3000);
                });
        });
    }

    // Admin: Download Leads as CSV (Excel Compatible)
    // Admin: Download Logic
    // Helper to download CSV
    const downloadCSV = (data, filename) => {
        if (!Array.isArray(data) || data.length === 0) {
            alert("No data found for this category.");
            return;
        }

        const headers = ["Date", "Name", "Email", "Phone", "Experience", "Capital", "Goal", "Booking Date", "Time Slot"];
        const csvContent = [
            headers.join(","),
            ...data.map(lead => `"${lead.date}","${lead.name}","${lead.email}","${lead.phone}","${lead.experience || ''}","${lead.capital || ''}","${lead.goal || ''}","${lead.booking_date || ''}","${lead.time_slot || ''}"`)
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Helper to fetch data
    const fetchLeads = (filterCallback, filename) => {
        const password = prompt("🔒 Admin Access Required\nEnter the admin password:");
        if (!password) return;

        fetch(`get_leads.php?password=${encodeURIComponent(password)}`)
            .then(response => {
                if (response.status === 403) throw new Error("Access Denied! Incorrect password.");
                return response.json();
            })
            .then(leads => {
                if (!Array.isArray(leads)) leads = [];
                // Filter data
                const filtered = leads.filter(filterCallback);
                downloadCSV(filtered, filename);
            })
            .catch(error => alert(error.message));
    };

    const downloadLeadsBtn = document.getElementById('downloadLeadsBtn');
    if (downloadLeadsBtn) {
        downloadLeadsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Filter: Goal is NOT 'Call Booking'
            fetchLeads(lead => lead.goal !== 'Call Booking', "fno_registrations.csv");
        });
    }

    const downloadCallsBtn = document.getElementById('downloadCallsBtn');
    if (downloadCallsBtn) {
        downloadCallsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Filter: Goal IS 'Call Booking'
            fetchLeads(lead => lead.goal === 'Call Booking', "fno_call_bookings.csv");
        });
    }

    // Secret Admin Mode: Show button only if URL has ?admin=true
    if (urlParams.get('admin') === 'true') {
        const adminPanel = document.getElementById('adminPanel');
        if (adminPanel) adminPanel.style.display = 'block';
    }
    // --- Testimonial Slider Logic (Now with Touch Support) ---
    const testimonialTrack = document.querySelector('.testimonial-slider-track');
    const testimonialWrapper = document.querySelector('.testimonial-slider-wrapper');

    if (testimonialTrack && testimonialWrapper) {
        const tSlides = document.querySelectorAll('.testimonial-slide');
        const tPrevBtn = document.querySelector('.prev-slide');
        const tNextBtn = document.querySelector('.next-slide');
        const tDots = document.querySelectorAll('.slider-dots .dot');
        let tCurrentIndex = 0;
        const tTotalSlides = tSlides.length;

        function getTSlidesPerView() {
            if (window.innerWidth <= 768) return 1;
            if (window.innerWidth <= 1024) return 2;
            return 3;
        }

        function updateTestimonialSlider() {
            if (tSlides.length === 0) return;

            const slidesPerView = getTSlidesPerView();
            const maxIndex = tTotalSlides - slidesPerView;

            if (tCurrentIndex > maxIndex) tCurrentIndex = maxIndex;
            if (tCurrentIndex < 0) tCurrentIndex = 0;

            const slideWidth = tSlides[0].getBoundingClientRect().width;
            const style = window.getComputedStyle(testimonialTrack);
            const gap = parseFloat(style.gap) || 0;

            const offset = tCurrentIndex * (slideWidth + gap);
            testimonialTrack.style.transform = `translateX(-${offset}px)`;

            tDots.forEach((dot, index) => {
                dot.classList.toggle('active', index === tCurrentIndex);
                dot.style.display = index > maxIndex ? 'none' : 'block';
            });
        }

        if (tNextBtn) {
            tNextBtn.addEventListener('click', () => {
                const slidesPerView = getTSlidesPerView();
                if (tCurrentIndex < tTotalSlides - slidesPerView) {
                    tCurrentIndex++;
                } else {
                    tCurrentIndex = 0;
                }
                updateTestimonialSlider();
            });
        }

        if (tPrevBtn) {
            tPrevBtn.addEventListener('click', () => {
                if (tCurrentIndex > 0) {
                    tCurrentIndex--;
                } else {
                    const slidesPerView = getTSlidesPerView();
                    tCurrentIndex = Math.max(0, tTotalSlides - slidesPerView);
                }
                updateTestimonialSlider();
            });
        }

        tDots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                tCurrentIndex = index;
                updateTestimonialSlider();
            });
        });

        // Touch Support for Swiping reviews
        let tStartX = 0;
        let tIsMoving = false;

        testimonialWrapper.addEventListener('touchstart', (e) => {
            tStartX = e.touches[0].clientX;
            tIsMoving = false;
        }, { passive: true });

        testimonialWrapper.addEventListener('touchmove', () => {
            tIsMoving = true;
        }, { passive: true });

        testimonialWrapper.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX;
            const diffX = tStartX - endX;

            if (tIsMoving && Math.abs(diffX) > 40) {
                if (diffX > 0) {
                    tNextBtn.click();
                } else {
                    tPrevBtn.click();
                }
            }
            tIsMoving = false;
        }, { passive: true });

        window.addEventListener('resize', updateTestimonialSlider);
        setTimeout(updateTestimonialSlider, 500);
    }

    // --- Call Booking Modal Logic ---
    if (callModal && callForm) {
        const closeCallBtn = callModal.querySelector('.close-modal');
        const calendlyButtons = document.querySelectorAll('.trigger-call-modal');

        // Override Calendly links to open our modal
        calendlyButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const newUrl = new URL(window.location.href);
                newUrl.searchParams.set('action', 'book-call');
                window.history.pushState({}, '', newUrl);
                openModal(callModal);
                populateTimeSlots();
            });
        });

        // Close Logic
        if (closeCallBtn) {
            closeCallBtn.addEventListener('click', () => {
                closeModal(callModal);
                const newUrl = new URL(window.location.href);
                newUrl.searchParams.delete('action');
                window.history.pushState({}, '', newUrl);
            });
        }

        callModal.addEventListener('click', (e) => {
            if (e.target === callModal) {
                closeModal(callModal);
                const newUrl = new URL(window.location.href);
                newUrl.searchParams.delete('action');
                window.history.pushState({}, '', newUrl);
            }
        });

        // Date selection change
        const dateSelect = document.getElementById('callDate');
        if (dateSelect) {
            dateSelect.addEventListener('change', populateTimeSlots);
        }

        // Handle Form Submission with Razorpay Integration
        callForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = callForm.querySelector('button');
            const originalText = btn.innerHTML;
            const errorMsg = document.getElementById('callFormErrorMessage');

            // Form Data
            const name = document.getElementById('callName').value.trim();
            const phone = document.getElementById('callPhone').value.trim();
            const email = document.getElementById('callEmail').value.trim();
            const bookingDate = document.getElementById('callDate').value;
            const timeSlot = document.getElementById('callTime').value;

            // Simple Validation
            if (!/^\d{10}$/.test(phone)) {
                if (errorMsg) {
                    errorMsg.textContent = "Invalid WhatsApp Number (10 digits required)";
                    errorMsg.style.display = 'block';
                }
                return;
            }
            if (errorMsg) errorMsg.style.display = 'none';

            // Razorpay Payment Options
            const options = {
                "key": "rzp_live_SErxzFODB4OaHh", // REPLACE THIS WITH YOUR RAZORPAY KEY ID
                "amount": "9900", // Amount is in currency subunits. Default currency is INR. Hence, 9900 refers to 9900 paise or ₹99.
                "currency": "INR",
                "name": "FNO Gurukul",
                "description": "1:1 Strategy Call Booking Fee",
                "image": "fnogurukulmainlogo.png",
                "handler": function (response) {
                    // Payment successful! Now submit the form data to our backend.
                    console.log("Payment Successful:", response.razorpay_payment_id);
                    submitCallBooking(response.razorpay_payment_id);
                },
                "prefill": {
                    "name": name,
                    "email": email,
                    "contact": phone
                },
                "theme": {
                    "color": "#ff6b00"
                },
                "modal": {
                    "ondismiss": function () {
                        btn.innerHTML = originalText;
                    }
                }
            };

            const rzp1 = new Razorpay(options);

            rzp1.on('payment.failed', function (response) {
                if (errorMsg) {
                    errorMsg.textContent = "Payment Failed: " + response.error.description;
                    errorMsg.style.display = 'block';
                }
                btn.innerHTML = originalText;
            });

            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Initializing Payment...';
            rzp1.open();

            // Function to handle the actual backend submission
            function submitCallBooking(paymentId) {
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Confirming Booking...';

                fetch('register.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name, email, phone,
                        booking_date: bookingDate,
                        time_slot: timeSlot,
                        payment_id: paymentId,
                        goal: 'Call Booking',
                        experience: 'Not Specified',
                        capital: 'Not Specified'
                    })
                })
                    .then(res => res.json())
                    .then(data => {
                        if (data.status === 'success') {
                            btn.style.background = '#10b981';
                            btn.innerHTML = '<i class="fa-solid fa-check"></i> Booked!';

                            const modalHeader = callModal.querySelector('.modal-header');
                            const successMsg = document.getElementById('callSuccessMessage');

                            if (modalHeader) modalHeader.style.display = 'none';
                            callForm.style.display = 'none';
                            if (successMsg) successMsg.style.display = 'block';

                            setTimeout(() => {
                                closeModal(callModal);
                                setTimeout(() => {
                                    // Reset for next time
                                    callForm.reset();
                                    btn.innerHTML = originalText;
                                    btn.style.background = '';
                                    callForm.style.display = 'block';
                                    if (modalHeader) modalHeader.style.display = 'block';
                                    if (successMsg) successMsg.style.display = 'none';
                                }, 500);
                            }, 5000);
                        } else {
                            throw new Error(data.message || "Submission failed");
                        }
                    })
                    .catch(err => {
                        console.error(err);
                        if (errorMsg) {
                            errorMsg.textContent = "Booking Failed but payment was successful. Please contact support with Payment ID: " + paymentId;
                            errorMsg.style.display = 'block';
                        }
                        btn.innerHTML = originalText;
                    });
            }
        });
    }

    // --- Instagram Reels Carousel Logic ---
    const reelsTrack = document.querySelector('.reels-track');
    const reelsContainer = document.querySelector('.reels-carousel-container');

    if (reelsTrack && reelsContainer) {
        const slides = document.querySelectorAll('.reel-slide');
        const prevBtn = document.querySelector('.prev-reel');
        const nextBtn = document.querySelector('.next-reel');
        const dots = document.querySelectorAll('.reel-dot');
        let currentIndex = 0;
        const totalSlides = slides.length;

        function getSlidesPerView() {
            if (window.innerWidth <= 768) return 1;
            if (window.innerWidth <= 1024) return 2;
            return 3;
        }

        function updateReelsSlider() {
            if (slides.length === 0) return;

            const slidesPerView = getSlidesPerView();
            const maxIndex = totalSlides - slidesPerView;

            if (currentIndex > maxIndex) currentIndex = maxIndex;
            if (currentIndex < 0) currentIndex = 0;

            const slideWidth = slides[0].getBoundingClientRect().width;
            const style = window.getComputedStyle(reelsTrack);
            const gap = parseFloat(style.gap) || 0;

            const offset = currentIndex * (slideWidth + gap);
            reelsTrack.style.transform = `translateX(-${offset}px)`;

            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentIndex);
                dot.style.display = index > maxIndex ? 'none' : 'block';
            });
        }

        // Improved Touch Support for Swiping AND Tapping
        let startX = 0;
        let startTime = 0;
        let isMoving = false;

        reelsContainer.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startTime = Date.now();
            isMoving = false;
        }, { passive: true });

        reelsContainer.addEventListener('touchmove', () => {
            isMoving = true;
        }, { passive: true });

        reelsContainer.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX;
            const diffX = startX - endX;
            const timeDiff = Date.now() - startTime;

            // If it's a swipe (moved enough distance)
            if (isMoving && Math.abs(diffX) > 40) {
                if (diffX > 0) {
                    nextBtn.click();
                } else {
                    prevBtn.click();
                }
            }
            // If it's a quick tap (short time, little movement)
            else if (!isMoving || (timeDiff < 250 && Math.abs(diffX) < 10)) {
                const touchLayer = e.target.closest('.reel-touch-layer');
                if (touchLayer) {
                    // Temporarily disable the layer to let the click through to the iframe
                    touchLayer.style.pointerEvents = 'none';

                    // Restore it after a delay so swiping works again
                    setTimeout(() => {
                        touchLayer.style.pointerEvents = 'auto';
                    }, 1000);
                }
            }
        }, { passive: true });

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const slidesPerView = getSlidesPerView();
                if (currentIndex < totalSlides - slidesPerView) {
                    currentIndex++;
                } else {
                    currentIndex = 0;
                }
                updateReelsSlider();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentIndex > 0) {
                    currentIndex--;
                } else {
                    const slidesPerView = getSlidesPerView();
                    currentIndex = Math.max(0, totalSlides - slidesPerView);
                }
                updateReelsSlider();
            });
        }

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                currentIndex = index;
                updateReelsSlider();
            });
        });

        window.addEventListener('resize', updateReelsSlider);
        setTimeout(updateReelsSlider, 500);
    }

});

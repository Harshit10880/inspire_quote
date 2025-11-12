    AOS.init({ once: true });

        // Burger Menu
        const burger = document.getElementById('burger');
        const mobileMenu = document.getElementById('mobileMenu');
        let menuOpen = false;
        burger.addEventListener('click', () => {
            menuOpen = !menuOpen;
            mobileMenu.classList.toggle('open');
            // Toggle icon for better mobile UX
            burger.innerHTML = menuOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
        });

        // --- NEW: SPA Section Management ---
        const contentSections = document.querySelectorAll('.content-section');
        const navLinks = document.querySelectorAll('.nav-link');

        function showSection(targetId) {
            // Hide all sections, remove active class from links
            contentSections.forEach(section => {
                // Check for the specific flex styles needed for home section centering
                if (section.id === 'home') {
                    section.style.display = 'none';
                } else {
                    section.style.display = 'none';
                }
            });
            navLinks.forEach(link => {
                link.classList.remove('active');
            });

            // Show target section and add active class to link
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                if (targetId === '#home') {
                    targetSection.style.display = 'flex'; // Use flex for centering the hero content
                } else {
                    targetSection.style.display = 'block';
                }

                // Find and activate the corresponding nav link (desktop and mobile)
                document.querySelectorAll(`a[href="${targetId}"]`).forEach(link => {
                    link.classList.add('active');
                });

                // Special handling for the Explore section on load to render quotes
                if (targetId === '#explore') {
                    renderQuotes(currentCategory, searchInput.value.toLowerCase());
                }

                // Special handling for the Leaderboard section
                if (targetId === '#leaderboard') {
                    renderLeaderboard();
                }

                // Special handling for the Dashboard section
                if (targetId === '#dashboard') {
                    renderDashboard();
                }

                // Scroll to top of the visible section's content area
                // We keep smooth behavior here for navigation jumps, but the mouse scroll is fast now
                window.scrollTo({ top: 0, behavior: "smooth" });
            }

            // Close mobile menu if open
            if (menuOpen) {
                mobileMenu.classList.remove('open');
                menuOpen = false;
                burger.innerHTML = '<i class="fas fa-bars"></i>';
            }
        }

        // Initial load: show home section
        showSection('#home');

        // Attach listeners to navigation links (including footer links)
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener("click", function (e) {
                const href = this.getAttribute("href");
                // Only hijack clicks for internal section links, not '#' or other links like the footer
                if (href && href.startsWith('#') && href.length > 1 && href !== '#contact') {
                    e.preventDefault();
                    showSection(href);
                }
            });
        });

        // --- End: SPA Section Management ---

        // --- LOCAL STORAGE FUNCTIONS ---
        // Default Quotes (Original data, serves as a fallback/initial dataset)
        const defaultQuotes = [
            { id: 1, text: "Art enables us to find ourselves and lose ourselves at the same time.", author: "Thomas Merton", date: "2025-10-01", category: "art", likes: 120, isUserQuote: false },
            { id: 2, text: "Love is the flower you’ve got to let grow.", author: "John Lennon", date: "2025-09-28", category: "love", likes: 550, isUserQuote: false },
            { id: 3, text: "Life is what happens when you’re busy making other plans.", author: "Allen Sanders", date: "2025-10-05", category: "life", likes: 210, isUserQuote: false },
            { id: 4, text: "Success is not the key to happiness. Happiness is the key to success.", author: "Albert Schweitzer", date: "2025-10-02", category: "success", likes: 820, isUserQuote: false },
            { id: 5, text: "Dream big and dare to fail.", author: "Norman Vaughan", date: "2025-09-22", category: "dreams", likes: 410, isUserQuote: false },
            { id: 6, text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun", date: "2025-09-30", category: "motivation", likes: 950, isUserQuote: false },
            { id: 7, text: "Wisdom begins in wonder.", author: "Socrates", date: "2025-10-04", category: "wisdom", likes: 180, isUserQuote: false },
            { id: 8, text: "A real friend is one who walks in when the rest of the world walks out.", author: "Walter Winchell", date: "2025-09-25", category: "friendship", likes: 330, isUserQuote: false },
            { id: 9, text: "The purpose of our lives is to be happy.", author: "Dalai Lama", date: "2025-10-10", category: "life", likes: 640, isUserQuote: false },
            { id: 10, text: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein", date: "2025-10-08", category: "success", likes: 780, isUserQuote: false },
            { id: 11, text: "The best way to predict the future is to create it.", author: "Peter Drucker", date: "2025-10-07", category: "motivation", likes: 910, isUserQuote: false },
            { id: 12, text: "Where there is love, there is life.", author: "Mahatma Gandhi", date: "2025-10-06", category: "love", likes: 480, isUserQuote: false },
            { id: 13, text: "Art washes away from the soul the dust of everyday life.", author: "Pablo Picasso", date: "2025-10-03", category: "art", likes: 150, isUserQuote: false },
        ];

        function saveQuotes(quotesArray) {
            localStorage.setItem('inspireQuotes', JSON.stringify(quotesArray));
        }

        function getQuotes() {
            const localQuotes = localStorage.getItem('inspireQuotes');
            if (localQuotes) {
                // If quotes exist in localStorage, use them
                return JSON.parse(localQuotes);
            }
            // Otherwise, use the default set and save it to localStorage for the first run
            saveQuotes(defaultQuotes);
            return defaultQuotes;
        }

        let quotes = getQuotes(); // Initialize quotes from local storage or defaults
        // --- END LOCAL STORAGE FUNCTIONS ---

        // --- NEW: LIKES LOCAL STORAGE FUNCTIONS ---
        function saveLikedQuotes(likedIds) {
            localStorage.setItem('likedQuotes', JSON.stringify(likedIds));
        }

        function initializeLikedQuotes() {
            const localLiked = localStorage.getItem('likedQuotes');
            return localLiked ? JSON.parse(localLiked) : [];
        }

        let likedQuotes = initializeLikedQuotes(); // Initialize array of liked quote IDs

        // Global function to toggle like status
        window.toggleLike = function (quoteId) {
            const id = parseInt(quoteId);
            const quoteIndex = quotes.findIndex(q => q.id === id);

            if (quoteIndex === -1) return; // Quote not found

            const isLiked = likedQuotes.includes(id);

            if (isLiked) {
                // Unlike the quote
                quotes[quoteIndex].likes--;
                likedQuotes = likedQuotes.filter(qId => qId !== id);
                console.log(`Unliked quote ${id}. New likes: ${quotes[quoteIndex].likes}`);
            } else {
                // Like the quote
                quotes[quoteIndex].likes++;
                likedQuotes.push(id);
                console.log(`Liked quote ${id}. New likes: ${quotes[quoteIndex].likes}`);
            }

            // Save changes to Local Storage
            saveQuotes(quotes);
            saveLikedQuotes(likedQuotes);

            // Re-render sections that show likes/heart status
            const currentSectionId = document.querySelector('.nav-link.active').getAttribute('href');
            if (currentSectionId === '#explore') {
                renderQuotes(currentCategory, searchInput.value.toLowerCase());
            } else if (currentSectionId === '#leaderboard') {
                renderLeaderboard();
            }

            // Update dashboard counts in case a user quote was liked
            renderDashboard();
        };
        // --- END: LIKES LOCAL STORAGE FUNCTIONS ---

        // Mock Comments Data (indexed by quote ID)
        const mockComments = {
            6: [
                { user: "InspoUser", text: "So true! Starting is the hardest part.", date: "2025-11-09" },
                { user: "HabitMaster", text: "It's all about consistency, not intensity.", date: "2025-11-08" }
            ],
            4: [
                { user: "JoySeeker", text: "A powerful shift in perspective.", date: "2025-11-09" }
            ]
        };

        const quoteContainer = document.getElementById('quoteContainer');
        const categoryBtns = document.querySelectorAll('.category-btn');
        const searchInput = document.getElementById('searchInput');

        function renderComments(quoteId) {
            const comments = mockComments[quoteId] || [];
            let commentsHtml = '';

            if (comments.length === 0) {
                commentsHtml += '<p class="text-sm text-gray-400 italic mb-2">No comments yet. Be the first to start the discussion!</p>';
            } else {
                comments.forEach(comment => {
                    commentsHtml += `
                        <div class="p-2 border-b border-gray-100 last:border-b-0">
                            <span class="font-semibold text-xs text-red-500">${comment.user}:</span> 
                            <span class="text-sm text-gray-700">${comment.text}</span>
                        </div>
                    `;
                });
            }

            // Add mock comment input
            commentsHtml += `
                 <div class="mt-3 pt-3 border-t border-gray-100">
                     <input type="text" placeholder="Add your comment..." class="w-full p-2 text-sm border rounded-lg focus:outline-none focus:border-red-400">
                 </div>
            `;

            return commentsHtml;
        }

        // New: Toggle Comments Function
        window.toggleComments = function (quoteId) {
            const commentSection = document.getElementById(`commentSection-${quoteId}`);
            const toggleButton = document.getElementById(`toggleBtn-${quoteId}`);

            if (commentSection.style.display === 'block') {
                commentSection.style.display = 'none';
                toggleButton.innerHTML = `<i class="fas fa-comment-dots"></i> Discussion (${mockComments[quoteId]?.length || 0})`;
            } else {
                commentSection.innerHTML = renderComments(quoteId);
                commentSection.style.display = 'block';
                toggleButton.innerHTML = `<i class="fas fa-times"></i> Close Discussion`;
            }
        };

        function renderQuotes(filter = "all", searchTerm = "") {
            quoteContainer.innerHTML = "";

            const filteredByCat = quotes.filter(q => filter === "all" || q.category === filter);

            const finalFiltered = filteredByCat.filter(q =>
                q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                q.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                q.category.toLowerCase().includes(searchTerm.toLowerCase())
            );

            finalFiltered.forEach((q, index) => {
                const card = document.createElement('div');
                card.className = "quote-card";
                card.setAttribute('data-aos', 'fade-up');
                card.setAttribute('data-aos-delay', index * 100);

                const numComments = mockComments[q.id]?.length || 0;

                // Determine if the current user has liked this quote
                const isLiked = likedQuotes.includes(q.id);
                const heartClass = isLiked ? 'fas fa-heart text-red-500' : 'far fa-heart text-gray-500 hover:text-red-500';
                const likeTextClass = isLiked ? 'text-red-500' : 'text-gray-500';

                card.innerHTML = `
                    <div class="flex-grow relative z-10">
                        <p class="text-xl font-bold text-gray-800 mb-5 leading-relaxed">“${q.text}”</p>
                        <div class="flex flex-col mb-4 border-l-4 border-red-400 pl-3">
                            <h4 class="text-lg font-semibold text-gray-700">${q.author}</h4>
                            <span class="text-sm text-gray-500">${q.date}</span>
                        </div>
                    </div>
                    
                    <div class="flex justify-between items-center pt-3 border-t border-gray-100 relative z-10">
                        <span class="category-tag">${q.category}</span>
                        <div class="space-x-4 text-gray-500 flex items-center">
                            
                            <button class="flex items-center space-x-1" onclick="toggleLike(${q.id})" title="${isLiked ? 'Unlike' : 'Like'} Quote">
                                <span class="${likeTextClass} font-bold text-lg">${q.likes}</span>
                                <i class="${heartClass} transition text-lg"></i>
                            </button>
                            
                            <button id="toggleBtn-${q.id}" class="hover:text-red-500 transition text-sm toggle-btn" 
                                    onclick="toggleComments(${q.id})" title="View Discussion">
                                <i class="fas fa-comment-dots"></i> Discussion (${numComments})
                            </button>
                            
                            <button class="hover:text-red-500 transition text-lg" title="Copy Quote">
                                <i class="fas fa-copy"></i>
                            </button>
                            <button class="hover:text-red-500 transition text-lg" title="Share Quote">
                                <i class="fas fa-share-alt"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div id="commentSection-${q.id}" class="comment-section-container relative z-10">
                        </div>
                `;
                quoteContainer.appendChild(card);
            });
            AOS.refresh();
        }

        let currentCategory = "all";

        categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                currentCategory = btn.dataset.category;
                categoryBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderQuotes(currentCategory, searchInput.value);
            });
        });

        searchInput.addEventListener('input', e => {
            const val = e.target.value;
            renderQuotes(currentCategory, val);
        });

        // --- Leaderboard Rendering Function (UPDATED for like persistence) ---
        const leaderboardBody = document.getElementById('leaderboardBody');

        function renderLeaderboard() {
            // Sort quotes by likes in descending order
            const sortedQuotes = [...quotes].sort((a, b) => b.likes - a.likes);

            leaderboardBody.innerHTML = ''; // Clear previous content

            sortedQuotes.forEach((q, index) => {
                const rank = index + 1;
                const row = document.createElement('tr');
                row.className = rank <= 3 ? 'bg-red-50/50 font-semibold' : 'hover:bg-gray-50'; // Highlight top 3

                row.innerHTML = `
                    <td class="text-lg font-extrabold text-red-700">${rank}.</td>
                    <td>
                        <p class="text-gray-800 italic text-sm md:text-base">“${q.text.length > 80 ? q.text.substring(0, 80) + '...' : q.text}”</p>
                    </td>
                    <td class="text-center text-gray-700">${q.author}</td>
                    <td class="text-center"><span class="category-tag">${q.category}</span></td>
                    <td class="text-center text-red-600 font-extrabold flex items-center justify-center space-x-1">
                        <i class="fas fa-heart"></i>
                        <span>${q.likes}</span>
                    </td>
                `;
                leaderboardBody.appendChild(row);
            });
            AOS.refresh();
        }
        // --- End: Leaderboard Rendering Function ---

        // --- NEW: Dashboard Rendering Function with Streak Logic (UPDATED with LocalStorage) ---
        const streakCountElement = document.getElementById('streakCount');
        const quotesAddedCountElement = document.getElementById('quotesAddedCount');
        const totalLikesCountElement = document.getElementById('totalLikesCount');
        const userQuotesList = document.getElementById('userQuotesList');

        // Mock User Data for Dashboard/Streak Load/Save
        function saveUserData(data) {
            localStorage.setItem('inspireQuoteUserData', JSON.stringify(data));
        }

        function getUserData() {
            const localUserData = localStorage.getItem('inspireQuoteUserData');
            // Mock initial quotes logic adapted for the dashboard
            const initialUserQuotes = [
                { id: 9991, text: "The mind is everything. What you think you become.", category: "Wisdom", isLocal: true, date: '2025-11-08' },
                { id: 9992, text: "The only way to do great work is to love what you do.", category: "Motivation", isLocal: true, date: '2025-11-09' }
            ];

            const defaultUserData = {
                lastQuoteDate: '2025-11-09',
                totalQuotes: initialUserQuotes.length,
                totalLikes: 4120, // Hardcoded initial mock total likes
                userQuotes: initialUserQuotes,
                streak: 0
            };

            if (localUserData) {
                const parsedData = JSON.parse(localUserData);
                // Ensure legacy local storage gets updated with the full quotes array if needed
                if (!parsedData.userQuotes) {
                    parsedData.userQuotes = initialUserQuotes;
                }
                return parsedData;
            }
            saveUserData(defaultUserData);
            return defaultUserData;
        }

        const userData = getUserData();

        // Global function to remove a quote
        window.deleteUserQuote = function (quoteId) {
            if (!confirm("Are you sure you want to delete this quote? This action cannot be undone.")) {
                return;
            }

            const id = parseInt(quoteId);

            // 1. Remove from main quotes array
            const initialLength = quotes.length;
            quotes = quotes.filter(q => q.id !== id);
            if (quotes.length < initialLength) {
                saveQuotes(quotes); // Save if removal was successful
            }

            // 2. Remove from liked quotes array
            likedQuotes = likedQuotes.filter(qId => qId !== id);
            saveLikedQuotes(likedQuotes);

            // 3. Remove from mock user data array
            userData.userQuotes = userData.userQuotes.filter(q => q.id !== id);
            userData.totalQuotes = userData.userQuotes.length;
            saveUserData(userData);

            // 4. Re-render the dashboard to update the list and stats
            renderDashboard();

            console.log(`Quote ${quoteId} deleted.`);
        }
        
        // --- FIX: Corrected Streak Logic Helper ---
        // This function passively checks if the streak should be reset due to a missed day.
        function calculateCurrentStreak(lastDate, currentStreak) {
            if (!lastDate) return 0;

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const lastQuoteDay = new Date(lastDate);
            lastQuoteDay.setHours(0, 0, 0, 0);

            const diffDays = Math.floor((today - lastQuoteDay) / (1000 * 60 * 60 * 24));

            if (diffDays === 0 || diffDays === 1) {
                // Posted today (keep current streak) or posted yesterday (streak continues, wait for next post to increment)
                return currentStreak;
            } else {
                // Missed a day or more: streak resets to 0
                return 0;
            }
        }

        function renderDashboard() {
            // FIX: Use the passive check to reset the streak if a day was missed
            const correctedStreak = calculateCurrentStreak(userData.lastQuoteDate, userData.streak || 0);
            if (correctedStreak !== (userData.streak || 0)) {
                userData.streak = correctedStreak;
                saveUserData(userData); // Save the reset
            }
            
            streakCountElement.textContent = userData.streak; // Display the current/corrected streak
            quotesAddedCountElement.textContent = userData.userQuotes.length;

            // Calculate Total Likes for user's quotes (This is the Instagram-like feature)
            const userSubmissions = quotes.filter(q => q.isUserQuote);
            const totalLikes = userSubmissions.reduce((sum, q) => sum + q.likes, 0);
            totalLikesCountElement.textContent = totalLikes.toLocaleString(); // Format with commas

            // Render user quotes list
            userQuotesList.innerHTML = '';


            if (userSubmissions.length === 0) {
                userQuotesList.innerHTML = '<p class="text-gray-500 italic">No quotes added yet.</p>';
            } else {
                // Show max 5, newest first
                userSubmissions.slice(-5).reverse().forEach(q => {
                    const listItem = document.createElement('li');
                    listItem.className = 'flex justify-between items-center border-b pb-2';
                    listItem.innerHTML = `
                        <span class="text-gray-700 max-w-[80%]">“${q.text}”</span>
                        <div class="flex items-center space-x-3">
                            <span class="category-tag">${q.category}</span>
                            <button onclick="deleteUserQuote(${q.id})" title="Delete Quote" 
                                class="text-red-500 hover:text-red-700 transition">
                                <i class="fas fa-trash-alt text-sm"></i>
                            </button>
                        </div>
                    `;
                    userQuotesList.appendChild(listItem);
                });
            }

            // Highlight the card if streak is active
            if ((userData.streak || 0) > 0) {
                document.getElementById('streakCard').classList.add('border-4', 'border-red-500', 'ring-4', 'ring-red-100');
            } else {
                document.getElementById('streakCard').classList.remove('border-4', 'border-red-500', 'ring-4', 'ring-red-100');
            }

            AOS.refresh();
        }
        // --- End: Dashboard Rendering Function ---


        // --- NEW: Modal and Add Quote Logic (UPDATED with LocalStorage) ---
        const modal = document.getElementById('addQuoteModal');
        const form = document.getElementById('addQuoteForm');
        const submitMessage = document.getElementById('submitMessage');
        const allAddQuoteBtns = document.querySelectorAll('#heroAddQuoteBtn, #navAddQuoteBtn, #mobileAddQuoteBtn');


        function openModal() {
            modal.style.display = 'flex';
            // Use setTimeout to allow the display:flex change to take effect before adding the active class
            setTimeout(() => {
                modal.classList.add('active');
            }, 10);
            submitMessage.classList.add('hidden'); // Hide message on opening
        }

        function closeModal() {
            modal.classList.remove('active');
            setTimeout(() => {
                modal.style.display = 'none';
                form.reset(); // Clear form after closing
            }, 300); // Match transition duration
        }

        // Attach click listeners to all "Add Quote" buttons
        allAddQuoteBtns.forEach(btn => {
            btn.addEventListener('click', openModal);
        });

        // Handle form submission
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const quoteText = document.getElementById('quoteText').value.trim();
            const quoteAuthor = document.getElementById('quoteAuthor').value.trim();
            const quoteCategory = document.getElementById('quoteCategory').value;

            if (!quoteText || !quoteAuthor || !quoteCategory) {
                alert("Please fill in all fields.");
                return;
            }

            // Find the maximum existing ID and increment for the new quote
            const maxId = quotes.length > 0 ? Math.max(...quotes.map(q => q.id)) : 0;
            const newId = maxId + 1;
            const currentDate = new Date().toISOString().substring(0, 10);

            const newQuote = {
                id: newId,
                text: quoteText,
                author: quoteAuthor,
                date: currentDate, // Current date
                category: quoteCategory,
                likes: 0, // New quotes start with 0 likes
                isUserQuote: true // Flag to identify user-added quotes
            };

            // 1. Add the new quote to the global array
            quotes.push(newQuote);

            // 2. Save the updated main quotes array to localStorage
            saveQuotes(quotes);

            // 3. Update mock user data (for dashboard/streak)
            userData.totalQuotes += 1;
            // userData.lastQuoteDate = currentDate; 
            userData.userQuotes.push({
                id: newQuote.id,
                text: quoteText,
                category: quoteCategory,
                isLocal: true,
                date: currentDate
            });

            // ✅ Update streak properly (This active logic is correct)
            const today = new Date().toISOString().substring(0, 10);
            if (!userData.streak) userData.streak = 0;

            // If user has never posted before
            if (!userData.lastQuoteDate) {
                userData.streak = 1;
                userData.lastQuoteDate = today;
            } else {
                const lastDate = userData.lastQuoteDate;
                const lastDay = new Date(lastDate);
                const currentDay = new Date(today);
                const diffDays = Math.floor((currentDay - lastDay) / (1000 * 60 * 60 * 24));

                if (diffDays === 0) {
                    // already posted today → streak unchanged
                } else if (diffDays === 1) {
                    // posted yesterday → streak continues
                    userData.streak += 1;
                } else {
                    // missed a day → streak resets to 1 (because they posted today)
                    userData.streak = 1;
                }

                userData.lastQuoteDate = today;
            }


            saveUserData(userData);



            // 4. Provide feedback and reset
            submitMessage.classList.remove('hidden');
            form.reset();

            // Optional: Show the Explore section with the new quote
            // We force a re-render of the current section in case it's Explore.
            const currentSectionId = document.querySelector('.nav-link.active').getAttribute('href');
            if (currentSectionId === '#explore' || currentSectionId === '#dashboard' || currentSectionId === '#leaderboard') {
                showSection(currentSectionId);
            }

            // Automatically close modal after a brief delay
            setTimeout(() => {
                closeModal();
            }, 1500);

            console.log("New Quote Added:", newQuote);
        });
        // --- End: Modal and Add Quote Logic ---


        // Background Particles (Scoped inside IIFE)
        (function () {
            const canvas = document.getElementById('particles');
            const ctx = canvas.getContext('2d');
            let particlesArray = [];

            function resizeCanvas() {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
            }
            window.addEventListener('resize', resizeCanvas);
            resizeCanvas();

            class Particle {
                constructor() {
                    this.x = Math.random() * canvas.width;
                    this.y = Math.random() * canvas.height;
                    this.size = Math.random() * 2 + 1;
                    this.speedX = Math.random() * 0.3 - 0.15;
                    this.speedY = Math.random() * 0.3 - 0.15;
                    this.opacity = Math.random() * 0.5 + 0.3;
                }
                update() {
                    this.x += this.speedX;
                    this.y += this.speedY;
                    if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
                    if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
                }
                draw() {
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(239,68,68,${this.opacity})`;
                    ctx.fill();
                }
            }

            function initParticles() {
                particlesArray = [];
                const numParticles = 60;
                for (let i = 0; i < numParticles; i++) {
                    particlesArray.push(new Particle());
                }
            }

            function animateParticles() {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                particlesArray.forEach(p => {
                    p.update();
                    p.draw();
                });
                requestAnimationFrame(animateParticles);
            }

            initParticles();
            animateParticles();
        })();
        
        // Footer Particles (kept separate for clarity)
        const footerCanvas = document.getElementById('footerParticles');
        const footerCtx = footerCanvas.getContext('2d');
        footerCanvas.width = window.innerWidth;
        footerCanvas.height = 300;

        const particles = Array.from({ length: 50 }, () => ({
            x: Math.random() * footerCanvas.width,
            y: Math.random() * footerCanvas.height,
            r: Math.random() * 2 + 1,
            d: Math.random() * 0.5 + 0.2
        }));

        function draw() {
            footerCtx.clearRect(0, 0, footerCanvas.width, footerCanvas.height);
            footerCtx.fillStyle = 'rgba(255, 100, 100, 0.6)';
            particles.forEach(p => {
                footerCtx.beginPath();
                footerCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                footerCtx.fill();
                p.y -= p.d;
                if (p.y < 0) p.y = footerCanvas.height;
            });
            requestAnimationFrame(draw);
        }
        draw();

        window.addEventListener('resize', () => {
            footerCanvas.width = window.innerWidth;
            footerCanvas.height = 300;
        });

        // The following lines were likely part of an older transition logic and are incomplete/potentially error-causing:
        // targetSection.style.opacity = 0;
        // setTimeout(() => {
        //     targetSection.style.display = 'block';
        //     targetSection.style.opacity = 1;
        // }, 50);

        // A final call to render the quotes on page load if the URL fragment points to explore, otherwise they are rendered by showSection('#home') which is called earlier.
        // As showSection('#home') calls the necessary renders, no final function call is needed here.

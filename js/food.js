document.addEventListener('DOMContentLoaded', function() {
    // Initialize star rating system
    initStarRatings();
    
    // Load existing feedback
    loadFeedbackStats();
    
    // Load user streak
    loadUserStreak();
});

function initStarRatings() {
    const starContainers = document.querySelectorAll('.rating-stars');
    
    starContainers.forEach(container => {
        const stars = container.querySelectorAll('i');
        
        stars.forEach(star => {
            // Hover effect
            star.addEventListener('mouseenter', function() {
                const rating = this.dataset.rating;
                highlightStars(container, rating);
            });
            
            star.addEventListener('mouseleave', function() {
                const currentRating = container.dataset.currentRating || 0;
                highlightStars(container, currentRating);
            });
            
            // Click to set rating
            star.addEventListener('click', function() {
                const rating = this.dataset.rating;
                container.dataset.currentRating = rating;
                highlightStars(container, rating);
                
                // Store rating in nearby input or data attribute
                const foodItem = container.closest('.food-item');
                if (foodItem) {
                    foodItem.dataset.rating = rating;
                }
            });
        });
    });
}

function highlightStars(container, rating) {
    const stars = container.querySelectorAll('i');
    
    stars.forEach((star, index) => {
        if (index < rating) {
            star.className = 'fas fa-star active';
        } else {
            star.className = 'far fa-star';
        }
    });
}

function submitMealFeedback(meal) {
    const foodItems = document.querySelectorAll(`[data-meal="${meal}"]`);
    let hasFeedback = false;
    const feedback = {
        meal: meal,
        date: new Date().toISOString(),
        ratings: [],
        comments: []
    };
    
    foodItems.forEach((item, index) => {
        const dishName = item.dataset.dish;
        const rating = item.dataset.rating || 0;
        const comment = document.getElementById(`comment-${meal}-${index + 1}`).value;
        
        if (rating > 0) {
            hasFeedback = true;
            feedback.ratings.push({
                dish: dishName,
                rating: parseInt(rating)
            });
            
            if (comment) {
                feedback.comments.push({
                    dish: dishName,
                    comment: comment
                });
            }
        }
    });
    
    if (!hasFeedback) {
        alert('Please rate at least one item before submitting');
        return;
    }
    
    // Save feedback
    saveFeedback(feedback);
    
    // Update streak
    updateUserStreak();
    
    // Show success message
    showNotification(`${meal.charAt(0).toUpperCase() + meal.slice(1)} feedback submitted! Thank you!`, 'success');
    
    // Reset form
    resetMealFeedback(meal);
    
    // Reload stats
    loadFeedbackStats();
}

function saveFeedback(feedback) {
    let allFeedback = getFromStorage('foodFeedback') || [];
    allFeedback.push(feedback);
    saveToStorage('foodFeedback', allFeedback);
}

function loadFeedbackStats() {
    const container = document.getElementById('ratingsContainer');
    if (!container) return;
    
    const feedback = getFromStorage('foodFeedback') || [];
    const today = new Date().toDateString();
    const todayFeedback = feedback.filter(f => 
        new Date(f.date).toDateString() === today
    );
    
    // Aggregate ratings
    const dishRatings = {};
    
    todayFeedback.forEach(meal => {
        meal.ratings.forEach(r => {
            if (!dishRatings[r.dish]) {
                dishRatings[r.dish] = { total: 0, count: 0 };
            }
            dishRatings[r.dish].total += r.rating;
            dishRatings[r.dish].count += 1;
        });
    });
    
    // Display stats
    if (Object.keys(dishRatings).length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 30px; color: #666;">
                <i class="fas fa-chart-line" style="font-size: 3rem; color: #3498db; margin-bottom: 15px;"></i>
                <p>No ratings yet today. Be the first to give feedback!</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    for (const [dish, data] of Object.entries(dishRatings)) {
        const avgRating = data.total / data.count;
        const percentage = (avgRating / 5) * 100;
        
        html += `
            <div class="dish-stat">
                <span class="dish-name">${dish}</span>
                <div class="rating-bar">
                    <div class="rating-fill" style="width: ${percentage}%"></div>
                </div>
                <span class="rating-percent">${avgRating.toFixed(1)} ★</span>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

function loadUserStreak() {
    const streak = getFromStorage('feedbackStreak') || 0;
    document.getElementById('streakCount').textContent = streak;
    
    // Update reward badge based on streak
    const rewardBadge = document.getElementById('rewardBadge');
    if (streak >= 7) {
        rewardBadge.innerHTML = '🎁 Extra dessert + Special dish request!';
        rewardBadge.style.background = 'white';
        rewardBadge.style.color = '#27ae60';
    } else if (streak >= 5) {
        rewardBadge.innerHTML = '🍰 Extra dessert on Sunday!';
    } else if (streak >= 3) {
        rewardBadge.innerHTML = '🍪 Free cookie with dinner!';
    } else {
        rewardBadge.innerHTML = '⭐ Keep going! 7 days = Extra dessert';
    }
}

function updateUserStreak() {
    let streak = getFromStorage('feedbackStreak') || 0;
    const lastFeedback = getFromStorage('lastFeedbackDate');
    const today = new Date().toDateString();
    
    if (!lastFeedback) {
        streak = 1;
    } else {
        const lastDate = new Date(lastFeedback);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDate.toDateString() === yesterday.toDateString()) {
            streak += 1;
        } else if (lastDate.toDateString() !== today) {
            streak = 1;
        }
    }
    
    saveToStorage('feedbackStreak', streak);
    saveToStorage('lastFeedbackDate', today);
    loadUserStreak();
}

function resetMealFeedback(meal) {
    const foodItems = document.querySelectorAll(`[data-meal="${meal}"]`);
    
    foodItems.forEach((item, index) => {
        delete item.dataset.rating;
        const stars = item.querySelectorAll('.rating-stars i');
        stars.forEach(star => star.className = 'far fa-star');
        document.getElementById(`comment-${meal}-${index + 1}`).value = '';
    });
}

function switchView(view) {
    const buttons = document.querySelectorAll('.view-btn');
    buttons.forEach(btn => {
        if (btn.textContent.toLowerCase().includes(view)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Load different time range stats
    loadStatsForView(view);
}

function loadStatsForView(view) {
    const container = document.getElementById('ratingsContainer');
    const feedback = getFromStorage('foodFeedback') || [];
    
    let filteredFeedback = [];
    const now = new Date();
    
    if (view === 'day') {
        const today = now.toDateString();
        filteredFeedback = feedback.filter(f => 
            new Date(f.date).toDateString() === today
        );
    } else if (view === 'week') {
        const weekAgo = new Date(now.setDate(now.getDate() - 7));
        filteredFeedback = feedback.filter(f => 
            new Date(f.date) >= weekAgo
        );
    } else {
        const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
        filteredFeedback = feedback.filter(f => 
            new Date(f.date) >= monthAgo
        );
    }
    
    // Aggregate and display (similar to loadFeedbackStats)
    displayFilteredStats(filteredFeedback, container);
}

function displayFilteredStats(feedback, container) {
    const dishRatings = {};
    
    feedback.forEach(meal => {
        meal.ratings.forEach(r => {
            if (!dishRatings[r.dish]) {
                dishRatings[r.dish] = { total: 0, count: 0 };
            }
            dishRatings[r.dish].total += r.rating;
            dishRatings[r.dish].count += 1;
        });
    });
    
    if (Object.keys(dishRatings).length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 30px; color: #666;">
                <p>No ratings for this period</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    for (const [dish, data] of Object.entries(dishRatings)) {
        const avgRating = data.total / data.count;
        const percentage = (avgRating / 5) * 100;
        
        html += `
            <div class="dish-stat">
                <span class="dish-name">${dish}</span>
                <div class="rating-bar">
                    <div class="rating-fill" style="width: ${percentage}%"></div>
                </div>
                <span class="rating-percent">${avgRating.toFixed(1)} ★ (${data.count} votes)</span>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

// Storage utility functions
function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getFromStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}
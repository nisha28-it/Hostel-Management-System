document.addEventListener('DOMContentLoaded', function() {
    // Update date and time
    updateDateTime();
    setInterval(updateDateTime, 1000);

    // Voting functionality
    const voteBtns = document.querySelectorAll('.vote-btn');
    voteBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const option = this.dataset.option;
            
            if (!this.classList.contains('voted')) {
                // Remove voted class from all buttons
                voteBtns.forEach(b => b.classList.remove('voted'));
                
                // Add voted class to clicked button
                this.classList.add('voted');
                this.textContent = 'Voted';
                
                // Update vote counts (demo)
                const voteCount = this.parentElement.querySelector('.vote-count');
                let count = parseInt(voteCount.textContent);
                voteCount.textContent = (count + 1) + ' votes';
                
                showNotification(`Voted for Option ${option}`, 'success');
            }
        });
    });

    // Mark notifications as read
    const notificationItems = document.querySelectorAll('.notification-item.unread');
    notificationItems.forEach(item => {
        item.addEventListener('click', function() {
            this.classList.remove('unread');
            updateNotificationCount();
        });
    });

    // Load dashboard data
    loadDashboardData();
});

function updateDateTime() {
    const now = new Date();
    
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        dateElement.textContent = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        timeElement.textContent = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }
}

function updateNotificationCount() {
    const unreadCount = document.querySelectorAll('.notification-item.unread').length;
    const countBadge = document.querySelector('.notification-count');
    
    if (countBadge) {
        countBadge.textContent = unreadCount;
        if (unreadCount === 0) {
            countBadge.style.display = 'none';
        } else {
            countBadge.style.display = 'flex';
        }
    }
}

function loadDashboardData() {
    // Load complaints from localStorage
    const complaints = getFromStorage('complaints') || [];
    updateComplaintList(complaints);
    
    // Load menu data
    loadTodayMenu();
}

function updateComplaintList(complaints) {
    const complaintList = document.querySelector('.complaint-list');
    if (!complaintList) return;
    
    const activeComplaints = complaints.filter(c => c.status !== 'resolved').slice(0, 3);
    
    if (activeComplaints.length > 0) {
        complaintList.innerHTML = activeComplaints.map(complaint => `
            <div class="complaint-item">
                <div class="complaint-info">
                    <h4>${complaint.issue}</h4>
                    <p><i class="far fa-clock"></i> ${formatDate(complaint.date)} • Room ${complaint.room}</p>
                </div>
                <span class="status-badge status-${complaint.status === 'in-progress' ? 'progress' : complaint.status}">
                    ${complaint.status === 'in-progress' ? 'In Progress' : 
                      complaint.status === 'pending' ? 'Pending' : 'Resolved'}
                </span>
            </div>
        `).join('');
    }
}

function loadTodayMenu() {
    // This would normally fetch from API
    const menu = {
        breakfast: 'Poha, Samosa, Tea',
        lunch: 'Rajma Rice, Salad, Raita',
        dinner: 'Roti, Paneer, Dal'
    };
    
    // Update menu display
    const menuItems = document.querySelectorAll('.menu-item .meal-items');
    if (menuItems.length >= 3) {
        menuItems[0].textContent = menu.breakfast;
        menuItems[1].textContent = menu.lunch;
        menuItems[2].textContent = menu.dinner;
    }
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

// Utility functions (reused from script.js)
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });
}

function getFromStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}
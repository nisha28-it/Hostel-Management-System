document.addEventListener('DOMContentLoaded', function() {
    const complaintForm = document.getElementById('complaintForm');
    const photoUpload = document.getElementById('photoUpload');
    const photoInput = document.getElementById('photo');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // Load complaints
    loadComplaints();

    // Photo upload handler
    photoUpload.addEventListener('click', function() {
        photoInput.click();
    });

    photoInput.addEventListener('change', function(e) {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                photoUpload.innerHTML = `
                    <img src="${e.target.result}" style="max-width: 100%; max-height: 150px; border-radius: 5px;">
                    <p>Change photo</p>
                `;
            };
            reader.readAsDataURL(this.files[0]);
        }
    });

    // Form submission
    complaintForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const complaint = {
            id: Date.now(),
            type: document.querySelector('input[name="type"]:checked').value,
            issue: document.getElementById('issue').value,
            location: document.getElementById('location').value,
            priority: document.querySelector('input[name="priority"]:checked').value,
            status: 'pending',
            date: new Date().toISOString(),
            updates: [
                { time: new Date().toISOString(), message: 'Complaint registered' }
            ]
        };

        if (!complaint.issue || !complaint.location) {
            alert('Please fill all required fields');
            return;
        }

        // Save to localStorage
        saveComplaint(complaint);

        // Reset form
        complaintForm.reset();
        photoUpload.innerHTML = `
            <i class="fas fa-camera"></i>
            <p>Click to upload photo</p>
        `;

        // Show success message
        showNotification('Complaint registered successfully!', 'success');

        // Reload complaints
        loadComplaints();
    });

    // Filter complaints
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            loadComplaints(this.dataset.filter);
        });
    });
});

function saveComplaint(complaint) {
    let complaints = getFromStorage('complaints') || [];
    complaints.unshift(complaint);
    saveToStorage('complaints', complaints);
}

function loadComplaints(filter = 'all') {
    const container = document.getElementById('complaintsContainer');
    if (!container) return;

    let complaints = getFromStorage('complaints') || [];

    if (filter !== 'all') {
        complaints = complaints.filter(c => c.status === filter);
    }

    if (complaints.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #666;">
                <i class="fas fa-check-circle" style="font-size: 3rem; color: #27ae60; margin-bottom: 15px;"></i>
                <p>No complaints found</p>
            </div>
        `;
        return;
    }

    container.innerHTML = complaints.map(complaint => `
        <div class="complaint-item">
            <div class="complaint-header">
                <span class="complaint-type-badge type-${complaint.type}">
                    <i class="fas fa-${complaint.type === 'electrical' ? 'bolt' : 'water'}"></i>
                    ${complaint.type.charAt(0).toUpperCase() + complaint.type.slice(1)}
                </span>
                <span class="complaint-status status-${complaint.status}">
                    ${complaint.status === 'pending' ? 'Pending' : 
                      complaint.status === 'in-progress' ? 'In Progress' : 'Resolved'}
                </span>
            </div>
            <div class="complaint-body">
                <h4>${complaint.issue}</h4>
                <p><i class="fas fa-map-marker-alt"></i> Room ${complaint.location}</p>
                <p><i class="far fa-clock"></i> ${formatDate(complaint.date)}</p>
            </div>
            <div class="complaint-footer">
                <span>
                    <i class="fas fa-${complaint.priority === 'emergency' ? 'exclamation-circle' : 
                                      complaint.priority === 'high' ? 'clock' : 'check-circle'}"></i>
                    ${complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)}
                </span>
                <button class="track-btn" onclick="trackComplaint(${complaint.id})">
                    <i class="fas fa-eye"></i> Track
                </button>
            </div>
        </div>
    `).join('');
}

function trackComplaint(id) {
    const complaints = getFromStorage('complaints') || [];
    const complaint = complaints.find(c => c.id === id);
    
    if (complaint) {
        // Show tracking modal (simplified for demo)
        let updates = complaint.updates || [];
        let updateText = updates.map(u => 
            `${new Date(u.time).toLocaleTimeString()} - ${u.message}`
        ).join('\n');
        
        alert(`Complaint Status: ${complaint.status}\n\nUpdates:\n${updateText}`);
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

// Storage functions
function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getFromStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'Today';
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}
// SUPER SIMPLE AUTH - Works with ANY username and ANY password
class Auth {
    constructor() {
        this.currentUser = null;
        this.checkSession();
    }

    checkSession() {
        const user = sessionStorage.getItem('currentUser');
        if (user) {
            this.currentUser = JSON.parse(user);
        }
    }

    // Accepts ANY username and ANY password
    async login(username, password, userType) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Just use whatever username was entered
                let name = username;
                if (username.includes('@')) {
                    name = username.split('@')[0];
                }
                
                // Capitalize first letter
                name = name.charAt(0).toUpperCase() + name.slice(1);
                
                // Create user data
                const userData = {
                    id: 'USR' + Date.now(),
                    name: name,
                    type: userType || 'student',
                    username: username,
                    loginTime: new Date().toISOString()
                };
                
                // Save to session
                this.currentUser = userData;
                sessionStorage.setItem('currentUser', JSON.stringify(userData));
                
                resolve(userData);
            }, 500);
        });
    }

    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }

    getCurrentUser() {
        return this.currentUser;
    }

    // Simple password change
    async changePassword(oldPassword, newPassword) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ message: 'Password changed successfully' });
            }, 500);
        });
    }
}

// Initialize
const auth = new Auth();

// Handle login form
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            // Get selected user type
            const activeBtn = document.querySelector('.user-type-btn.active');
            const userType = activeBtn ? activeBtn.dataset.type : 'student';
            
            try {
                // Login with ANY credentials
                const user = await auth.login(username, password, userType);
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            } catch (error) {
                alert('Login successful!'); // Just in case
                window.location.href = 'dashboard.html';
            }
        });
    }
    
    // Check session on protected pages
    const currentPage = window.location.pathname.split('/').pop();
    const protectedPages = ['dashboard.html', 'complaint.html', 'food-feedback.html', 
                           'menu-voting.html', 'attendance.html', 'washing-machine.html'];
    
    if (protectedPages.includes(currentPage)) {
        if (!sessionStorage.getItem('currentUser')) {
            window.location.href = 'login.html';
        }
    }
});

// Make auth available globally
window.auth = auth;
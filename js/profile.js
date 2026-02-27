// Profile Management Class
class ProfileManager {
    constructor() {
        this.user = JSON.parse(sessionStorage.getItem('currentUser')) || {
            name: 'Nisha Sharma',
            room: '304',
            email: 'nisha.sharma@college.edu'
        };
        this.init();
    }

    init() {
        this.loadUserData();
        this.attachEventListeners();
        this.checkPasswordStrength();
    }

    loadUserData() {
        // Load user data from localStorage or API
        const savedData = JSON.parse(localStorage.getItem('userProfile')) || {};
        
        // Update profile fields
        document.getElementById('fullName').textContent = savedData.fullName || 'Nisha Sharma';
        document.getElementById('dob').textContent = savedData.dob || '15 May 2003';
        document.getElementById('gender').textContent = savedData.gender || 'Female';
        document.getElementById('bloodGroup').textContent = savedData.bloodGroup || 'B+';
        document.getElementById('phone').textContent = savedData.phone || '+91 98765 43210';
        document.getElementById('email').textContent = savedData.email || 'nisha.sharma@college.edu';
        document.getElementById('emergency').textContent = savedData.emergency || '+91 98765 12345 (Father)';
        document.getElementById('address').textContent = savedData.address || '123 Hostel Street, Campus Area';
    }

    attachEventListeners() {
        // Password strength checker
        const newPassword = document.getElementById('newPassword');
        if (newPassword) {
            newPassword.addEventListener('input', () => this.checkPasswordStrength());
        }

        // Confirm password checker
        const confirmPassword = document.getElementById('confirmPassword');
        if (confirmPassword) {
            confirmPassword.addEventListener('input', () => this.checkPasswordMatch());
        }
    }

    checkPasswordStrength() {
        const password = document.getElementById('newPassword')?.value || '';
        const meter = document.getElementById('strengthMeter');
        const status = document.getElementById('strengthStatus');
        
        let strength = 0;
        
        // Length check
        if (password.length >= 8) strength += 20;
        if (password.length >= 12) strength += 10;
        
        // Character checks
        if (/[A-Z]/.test(password)) strength += 15;
        if (/[a-z]/.test(password)) strength += 15;
        if (/[0-9]/.test(password)) strength += 15;
        if (/[^A-Za-z0-9]/.test(password)) strength += 15;
        
        // Common password check
        const commonPasswords = ['password', '123456', 'qwerty', 'admin'];
        if (!commonPasswords.includes(password.toLowerCase())) strength += 10;
        
        // Update meter
        if (meter) {
            meter.style.width = strength + '%';
            meter.style.background = this.getStrengthColor(strength);
        }
        
        // Update status
        if (status) {
            if (strength < 40) {
                status.textContent = 'Weak';
                status.style.color = '#e74c3c';
            } else if (strength < 70) {
                status.textContent = 'Medium';
                status.style.color = '#f39c12';
            } else {
                status.textContent = 'Strong';
                status.style.color = '#27ae60';
            }
        }
        
        // Update requirements
        this.updateRequirements(password);
    }

    getStrengthColor(strength) {
        if (strength < 40) return '#e74c3c';
        if (strength < 70) return '#f39c12';
        return '#27ae60';
    }

    updateRequirements(password) {
        const reqs = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            special: /[^A-Za-z0-9]/.test(password),
            common: !['password', '123456', 'qwerty', 'admin'].includes(password.toLowerCase())
        };

        this.updateRequirementIcon('req-length', reqs.length);
        this.updateRequirementIcon('req-uppercase', reqs.uppercase);
        this.updateRequirementIcon('req-lowercase', reqs.lowercase);
        this.updateRequirementIcon('req-number', reqs.number);
        this.updateRequirementIcon('req-special', reqs.special);
        this.updateRequirementIcon('req-common', reqs.common);
    }

    updateRequirementIcon(elementId, isValid) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const icon = element.querySelector('i');
        if (isValid) {
            icon.className = 'fas fa-check';
            icon.style.color = '#27ae60';
            element.classList.remove('invalid');
            element.classList.add('valid');
        } else {
            icon.className = 'fas fa-times';
            icon.style.color = '#e74c3c';
            element.classList.remove('valid');
            element.classList.add('invalid');
        }
    }

    checkPasswordMatch() {
        const newPass = document.getElementById('newPassword')?.value;
        const confirmPass = document.getElementById('confirmPassword')?.value;
        const matchElement = document.getElementById('passwordMatch');
        
        if (!matchElement) return;
        
        if (!confirmPass) {
            matchElement.innerHTML = '';
        } else if (newPass === confirmPass) {
            matchElement.innerHTML = '<i class="fas fa-check" style="color: #27ae60;"></i> Passwords match';
            matchElement.style.color = '#27ae60';
        } else {
            matchElement.innerHTML = '<i class="fas fa-times" style="color: #e74c3c;"></i> Passwords do not match';
            matchElement.style.color = '#e74c3c';
        }
    }

    changePassword() {
        const currentPass = document.getElementById('currentPassword')?.value;
        const newPass = document.getElementById('newPassword')?.value;
        const confirmPass = document.getElementById('confirmPassword')?.value;
        
        // Validation
        if (!currentPass || !newPass || !confirmPass) {
            this.showNotification('Please fill all fields', 'error');
            return;
        }
        
        if (newPass !== confirmPass) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }
        
        // Check strength
        const strength = this.calculatePasswordStrength(newPass);
        if (strength < 40) {
            this.showNotification('Password is too weak', 'error');
            return;
        }
        
        // Simulate password change
        this.showNotification('Password changed successfully!', 'success');
        
        // Log password change
        this.logPasswordChange();
        
        // Close modal
        closePasswordModal();
    }

    calculatePasswordStrength(password) {
        let strength = 0;
        if (password.length >= 8) strength += 20;
        if (password.length >= 12) strength += 10;
        if (/[A-Z]/.test(password)) strength += 15;
        if (/[a-z]/.test(password)) strength += 15;
        if (/[0-9]/.test(password)) strength += 15;
        if (/[^A-Za-z0-9]/.test(password)) strength += 15;
        return strength;
    }

    logPasswordChange() {
        const history = JSON.parse(localStorage.getItem('passwordHistory')) || [];
        history.push({
            date: new Date().toISOString(),
            device: navigator.userAgent,
            ip: '192.168.1.' + Math.floor(Math.random() * 255)
        });
        localStorage.setItem('passwordHistory', JSON.stringify(history.slice(-10)));
    }

    saveReminder() {
        const period = document.getElementById('reminderPeriod')?.value;
        const method = document.querySelector('input[name="reminderMethod"]:checked')?.value;
        const email = document.getElementById('additionalEmail')?.value;
        
        const reminder = {
            period: parseInt(period),
            method: method,
            email: email,
            enabled: true,
            createdAt: new Date().toISOString()
        };
        
        localStorage.setItem('passwordReminder', JSON.stringify(reminder));
        this.showNotification('Password reminder set successfully!', 'success');
        closeReminderModal();
    }

    updateTwoFactor(method) {
        const buttons = document.querySelectorAll('.method-btn');
        buttons.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        localStorage.setItem('twoFactorMethod', method);
        this.showNotification(`Two-factor authentication set to ${method}`, 'success');
    }

    removeDevice(deviceId) {
        if (confirm('Remove this device from trusted devices?')) {
            this.showNotification('Device removed successfully', 'success');
        }
    }

    logoutAllDevices() {
        if (confirm('This will log you out from all other devices. Continue?')) {
            this.showNotification('Logged out from all other devices', 'success');
        }
    }

    editPersonalInfo() {
        // Create editable fields
        const fields = ['fullName', 'dob', 'phone', 'emergency', 'address'];
        const currentValues = {};
        
        fields.forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                currentValues[field] = element.textContent;
                const input = document.createElement('input');
                input.type = 'text';
                input.value = element.textContent;
                input.id = field + '-input';
                input.className = 'edit-input';
                element.innerHTML = '';
                element.appendChild(input);
            }
        });
        
        // Add save button
        const saveBtn = document.createElement('button');
        saveBtn.className = 'save-info-btn';
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
        saveBtn.onclick = () => this.savePersonalInfo(currentValues);
        
        document.querySelector('.personal-info .card-header').appendChild(saveBtn);
    }

    savePersonalInfo(oldValues) {
        const updatedData = {};
        const fields = ['fullName', 'dob', 'phone', 'emergency', 'address'];
        
        fields.forEach(field => {
            const input = document.getElementById(field + '-input');
            if (input) {
                updatedData[field] = input.value;
                document.getElementById(field).textContent = input.value;
            }
        });
        
        // Save to localStorage
        localStorage.setItem('userProfile', JSON.stringify(updatedData));
        
        // Remove inputs
        document.querySelectorAll('.edit-input').forEach(el => el.remove());
        document.querySelector('.save-info-btn')?.remove();
        
        this.showNotification('Profile updated successfully!', 'success');
    }

    showNotification(message, type) {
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
}

// Initialize profile manager
const profile = new ProfileManager();

// Global functions
function openChangePasswordModal() {
    document.getElementById('passwordModal').classList.add('show');
}

function closePasswordModal() {
    document.getElementById('passwordModal').classList.remove('show');
}

function openPasswordReminder() {
    document.getElementById('reminderModal').classList.add('show');
}

function closeReminderModal() {
    document.getElementById('reminderModal').classList.remove('show');
}

function viewPasswordHistory() {
    document.getElementById('historyModal').classList.add('show');
}

function closeHistoryModal() {
    document.getElementById('historyModal').classList.remove('show');
}

function openAvatarUpload() {
    document.getElementById('avatarModal').classList.add('show');
}

function closeAvatarModal() {
    document.getElementById('avatarModal').classList.remove('show');
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function previewAvatar() {
    const file = document.getElementById('avatarUpload').files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('avatarPreview').src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function uploadAvatar() {
    const preview = document.getElementById('avatarPreview').src;
    document.getElementById('profileAvatar').src = preview;
    closeAvatarModal();
    profile.showNotification('Profile picture updated!', 'success');
}

function set2FAMethod(method) {
    profile.updateTwoFactor(method);
}

function removeDevice(deviceId) {
    profile.removeDevice(deviceId);
}

function logoutAllDevices() {
    profile.logoutAllDevices();
}

function editSecurityQuestions() {
    alert('Security questions update feature coming soon!');
}

function viewAllActivity() {
    alert('View all activity log feature coming soon!');
}

function manageDevices() {
    alert('Device management feature coming soon!');
}

function checkPasswordStrength() {
    profile.checkPasswordStrength();
}

function checkPasswordMatch() {
    profile.checkPasswordMatch();
}

function changePassword() {
    profile.changePassword();
}

function saveReminder() {
    profile.saveReminder();
}

// Add notification styles
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 3000;
        animation: slideInRight 0.3s ease;
    }
    
    .notification.success {
        border-left: 4px solid #27ae60;
    }
    
    .notification.error {
        border-left: 4px solid #e74c3c;
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .edit-input {
        width: 100%;
        padding: 5px;
        border: 1px solid #3498db;
        border-radius: 4px;
    }
    
    .save-info-btn {
        padding: 5px 15px;
        background: #27ae60;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
    }
`;
document.head.appendChild(style);
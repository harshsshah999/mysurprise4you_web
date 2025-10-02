// Dashboard JavaScript - Completely Redesigned
// This file handles all dashboard functionality with proper event delegation

class DashboardManager {
    constructor() {
        this.currentBookings = [];
        this.currentBookingId = null;
        this.currentUser = null;
        this.init();
    }

    async init() {
        console.log('Dashboard Manager initializing...');
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    async setup() {
        try {
            // Check authentication
            await this.checkAuth();
            
            // Initialize components
            this.initializeDatePicker();
            this.initializeTemplateSelection();
            this.initializeEventListeners();
            
            // Load initial data
            await this.loadBookings();
            
            console.log('Dashboard setup complete');
        } catch (error) {
            console.error('Dashboard setup failed:', error);
        }
    }

    async checkAuth() {
        try {
            const response = await fetch('/api/auth/user', {
                credentials: 'include'
            });
            
            if (!response.ok) {
                window.location.href = '/auth.html';
                return;
            }
            
            this.currentUser = await response.json();
            console.log('User authenticated:', this.currentUser.email);
        } catch (error) {
            console.error('Auth check failed:', error);
            window.location.href = '/auth.html';
        }
    }

    initializeDatePicker() {
        const dateInput = document.getElementById('bookingDateTime');
        if (!dateInput) {
            console.error('Date input not found');
            return;
        }

        try {
            const fp = flatpickr(dateInput, {
                enableTime: true,
                minDate: "today",
                dateFormat: "Y-m-d H:i",
                time_24hr: false,
                defaultHour: 9,
                defaultMinute: 0,
                minuteIncrement: 30,
                disableMobile: false
            });
            console.log('Date picker initialized');
        } catch (error) {
            console.error('Date picker initialization failed:', error);
        }
    }

    initializeTemplateSelection() {
        const templateOptions = document.querySelectorAll('.template-option');
        console.log('Found template options:', templateOptions.length);
        
        templateOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                console.log('Template option clicked:', option.dataset.template);
                
                // Remove selected class from all options
                templateOptions.forEach(opt => opt.classList.remove('selected'));
                
                // Add selected class to clicked option
                option.classList.add('selected');
                
                console.log('Template selected:', option.dataset.template);
                
                // Update the current booking's template type if we're editing slides
                if (this.currentBookingId) {
                    this.updateBookingTemplate(option.dataset.template);
                }
            });
        });
    }

    async updateBookingTemplate(templateType) {
        if (!this.currentBookingId) return;
        
        try {
            const response = await fetch(`/api/bookings/${this.currentBookingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ template_type: templateType })
            });
            
            if (response.ok) {
                console.log('Template updated to:', templateType);
            }
        } catch (error) {
            console.error('Failed to update template:', error);
        }
    }

    initializeEventListeners() {
        // Booking form submission
        const bookingForm = document.getElementById('bookingForm');
        if (bookingForm) {
            bookingForm.addEventListener('submit', (e) => this.handleBookingSubmit(e));
        }

        // Use event delegation for dynamically created buttons
        document.addEventListener('click', (e) => {
            console.log('Click detected on:', e.target);
            console.log('Button with data-action:', e.target.closest('[data-action]'));
            
            if (e.target.closest('[data-action="edit-slides"]')) {
                const bookingId = e.target.closest('[data-action="edit-slides"]').dataset.bookingId;
                console.log('Edit slides clicked for booking:', bookingId);
                this.editSlides(parseInt(bookingId));
            } else if (e.target.closest('[data-action="preview-surprise"]')) {
                const bookingId = e.target.closest('[data-action="preview-surprise"]').dataset.bookingId;
                console.log('Preview surprise clicked for booking:', bookingId);
                this.previewSurprise(parseInt(bookingId));
            } else if (e.target.closest('[data-action="delete-booking"]')) {
                const bookingId = e.target.closest('[data-action="delete-booking"]').dataset.bookingId;
                console.log('Delete booking clicked for booking:', bookingId);
                this.deleteBooking(parseInt(bookingId));
            } else if (e.target.closest('[data-action="add-slide"]')) {
                console.log('Add slide clicked');
                this.addSlide();
            } else if (e.target.closest('[data-action="save-slides"]')) {
                console.log('Save slides clicked');
                this.saveSlides();
            } else if (e.target.closest('[data-action="remove-slide"]')) {
                console.log('Remove slide clicked');
                this.removeSlide(e.target.closest('[data-action="remove-slide"]'));
            } else if (e.target.closest('[data-action="update-background"]')) {
                console.log('Background type changed');
                this.updateBackgroundInput(e.target);
            } else if (e.target.closest('[data-action="upload-image"]')) {
                console.log('Image upload triggered');
                this.handleImageUpload(e.target);
            } else if (e.target.closest('[data-action="pick-gradient"]')) {
                const button = e.target.closest('[data-action="pick-gradient"]');
                const gradient = button.dataset.gradient;
                const container = button.closest('.mb-3');
                const input = container && container.querySelector('input[name="slideBackgroundValue"]');
                if (input) {
                    input.value = gradient;
                }
            }
        });
    }

    async handleBookingSubmit(e) {
        e.preventDefault();
        
        const submitButton = e.target.querySelector('button[type="submit"]');
        this.setLoadingState(submitButton, true, 'Creating Surprise...');
        
        try {
            const formData = new FormData(e.target);
            const bookingData = {
                startDate: document.getElementById('bookingDateTime').value,
                endDate: this.calculateEndDate(document.getElementById('bookingDateTime').value),
                recipientName: document.getElementById('recipientName').value.trim(),
                hirerName: this.currentUser?.email
            };

            // Validate data
            if (!bookingData.startDate || !bookingData.recipientName) {
                throw new Error('Please fill in all required fields');
            }

            // Validate date is not in the past (compare dates only, ignore time)
            const startDate = new Date(bookingData.startDate);
            const today = new Date();
            
            // Strip time and compare dates only
            const startDateOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
            const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            
            if (startDateOnly < todayOnly) {
                throw new Error('Please select today or a future date');
            }

            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(bookingData)
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to create surprise');
            }
            
            this.showSuccess(`Surprise for ${bookingData.recipientName} created successfully! 🎉`);
            e.target.reset();
            await this.loadBookings();
            
        } catch (error) {
            console.error('Booking creation failed:', error);
            this.showError(error.message || 'Failed to create surprise. Please try again.');
        } finally {
            this.setLoadingState(submitButton, false);
        }
    }

    calculateEndDate(startDate) {
        const endDate = new Date(startDate);
        endDate.setHours(endDate.getHours() + 24);
        return endDate.toISOString();
    }

    async loadBookings() {
        try {
            const response = await fetch('/api/bookings', {
                credentials: 'include'
            });
            
            if (!response.ok) {
                throw new Error('Failed to load surprises');
            }
            
            this.currentBookings = await response.json();
            this.renderBookings();
            this.updateStats();
            
        } catch (error) {
            console.error('Failed to load bookings:', error);
            this.showError('Failed to load surprises. Please try again.');
        }
    }

    renderBookings() {
        const bookingsList = document.getElementById('bookingsList');
        if (!bookingsList) {
            console.error('Bookings list element not found');
            return;
        }

        if (!this.currentBookings || this.currentBookings.length === 0) {
            bookingsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-gift"></i>
                    <h3>No surprises yet</h3>
                    <p>Create your first magical surprise to get started!</p>
                    <button class="btn btn-modern" onclick="document.getElementById('bookingForm').scrollIntoView({behavior: 'smooth'})">
                        <i class="fas fa-plus me-2"></i>Create Your First Surprise
                    </button>
                </div>
            `;
            return;
        }
        
        bookingsList.innerHTML = this.currentBookings.map(booking => `
            <div class="booking-card">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <div class="d-flex align-items-center mb-2">
                            <i class="fas fa-heart text-primary me-2"></i>
                            <h5 class="mb-0 fw-bold">For: ${booking.recipient_name}</h5>
                        </div>
                        <div class="row text-muted small">
                            <div class="col-sm-6">
                                <i class="fas fa-calendar-alt me-1"></i>
                                <strong>Starts:</strong> ${new Date(booking.start_date).toLocaleString()}
                            </div>
                            <div class="col-sm-6">
                                <i class="fas fa-calendar-check me-1"></i>
                                <strong>Ends:</strong> ${new Date(booking.end_date).toLocaleString()}
                            </div>
                        </div>
                        <div class="mt-2">
                            <span class="status-badge status-${booking.status}">
                                <i class="fas fa-${this.getStatusIcon(booking.status)} me-1"></i>
                                ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                        </div>
                    </div>
                    <div class="col-md-4 text-end">
                        <div class="btn-group-vertical w-100" role="group">
                            <button class="btn btn-modern btn-sm mb-2" data-action="edit-slides" data-booking-id="${booking.id}">
                                <i class="fas fa-edit me-2"></i>Design Surprise
                            </button>
                            <button class="btn btn-warning-modern btn-sm mb-2" data-action="preview-surprise" data-booking-id="${booking.id}">
                                <i class="fas fa-eye me-2"></i>Preview
                            </button>
                            <button class="btn btn-outline-danger btn-sm" data-action="delete-booking" data-booking-id="${booking.id}">
                                <i class="fas fa-trash me-2"></i>Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    async editSlides(bookingId) {
        console.log('Editing slides for booking:', bookingId);
        
        try {
            this.currentBookingId = bookingId;
            const booking = this.currentBookings.find(b => b.id === bookingId);
            
            if (!booking) {
                throw new Error('Booking not found');
            }

            // Show the slides editor
            const slidesEditor = document.getElementById('slidesEditor');
            if (slidesEditor) {
                slidesEditor.classList.remove('d-none');
                slidesEditor.scrollIntoView({ behavior: 'smooth' });
            }

            // Update booking info
            const bookingInfo = document.getElementById('selectedBookingInfo');
            if (bookingInfo) {
                bookingInfo.innerHTML = `
                    <h5>Editing slides for: ${booking.recipient_name}</h5>
                    <p>
                        Start: ${new Date(booking.start_date).toLocaleString()}<br>
                        End: ${new Date(booking.end_date).toLocaleString()}
                    </p>
                `;
            }

            // Set template selection
            const templateOptions = document.querySelectorAll('.template-option');
            templateOptions.forEach(option => {
                option.classList.remove('selected');
                if (option.dataset.template === booking.template_type) {
                    option.classList.add('selected');
                }
            });

            // Load existing slides
            await this.loadSlides(bookingId);
            
        } catch (error) {
            console.error('Failed to edit slides:', error);
            this.showError('Failed to load slides editor. Please try again.');
        }
    }

    async loadSlides(bookingId) {
        try {
            const response = await fetch(`/api/slides?bookingId=${bookingId}`, {
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('Failed to fetch slides');
            }

            const slides = await response.json();
            this.renderSlides(slides);
            
        } catch (error) {
            console.error('Failed to load slides:', error);
            // Add a blank slide if none exist
            this.renderSlides([]);
        }
    }

    renderSlides(slides) {
        const slidesContainer = document.getElementById('slidesContainer');
        if (!slidesContainer) {
            console.error('Slides container not found');
            return;
        }

        if (slides.length === 0) {
            slidesContainer.innerHTML = this.getSlideHTML();
        } else {
            slidesContainer.innerHTML = slides.map(slide => this.getSlideHTML(slide)).join('');
        }
    }

    getSlideHTML(slideData = null) {
        return `
            <form class="slide-card mb-4 border rounded p-3" data-slide-id="${slideData?.id || ''}">
                <div class="mb-3">
                    <label class="form-label">Title</label>
                    <input type="text" class="form-control" name="slideTitle" value="${slideData?.title || ''}" placeholder="Enter slide title">
                </div>
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" name="slideDescription" rows="3" placeholder="Enter slide description">${slideData?.description || ''}</textarea>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">
                                <i class="fas fa-link me-1"></i>Link URL
                                <small class="text-muted d-block">Enter the full URL (e.g., https://example.com)</small>
                            </label>
                            <input type="url" class="form-control" name="slideLinkUrl" value="${slideData?.link_url || ''}" placeholder="https://example.com">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">
                                <i class="fas fa-tag me-1"></i>Link Text
                                <small class="text-muted d-block">Text that appears on the button</small>
                            </label>
                            <input type="text" class="form-control" name="slideLinkTitle" value="${slideData?.link_title || ''}" placeholder="Click here">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">Background Type</label>
                            <select class="form-select" name="slideBackgroundType" data-action="update-background">
                                <option value="color" ${slideData?.background_type === 'color' ? 'selected' : ''}>Color</option>
                                <option value="image" ${slideData?.background_type === 'image' ? 'selected' : ''}>Image</option>
                                <option value="gradient" ${slideData?.background_type === 'gradient' ? 'selected' : ''}>Gradient</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label class="form-label">Background Value</label>
                            <div class="background-value-container">
                                ${this.getBackgroundInputHTML(slideData?.background_type || 'color', slideData?.background_value || '')}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="d-flex justify-content-between">
                    <button type="button" class="btn btn-outline-danger btn-sm" data-action="remove-slide">
                        <i class="fas fa-trash me-1"></i>Remove Slide
                    </button>
                    <div class="text-muted small">
                        Slide ${slideData?.order || 1}
                    </div>
                </div>
            </form>
        `;
    }

    getBackgroundInputHTML(type, value) {
        switch (type) {
            case 'color':
                return `<input type="color" class="form-control" name="slideBackgroundValue" value="${value || '#ff6b6b'}">`;
            case 'image':
                return `
                    <div class="d-flex gap-2">
                        <input type="file" class="form-control" name="slideBackgroundValue" accept="image/*" data-action="upload-image">
                        <input type="hidden" name="slideBackgroundValueHidden" value="${value || ''}">
                    </div>
                    ${value ? `<small class="text-muted">Current: ${value}</small>` : ''}
                `;
            case 'gradient':
                return `
                    <div class="d-grid gap-2">
                        <input type="text" class="form-control" name="slideBackgroundValue" value="${value || 'linear-gradient(45deg, #ff6b6b, #4ecdc4)'}" placeholder="linear-gradient(45deg, #ff6b6b, #4ecdc4)">
                        <div class="d-flex gap-2 flex-wrap">
                            ${[
                                'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
                                'linear-gradient(135deg, #667eea, #764ba2)',
                                'linear-gradient(135deg, #f093fb, #f5576c)',
                                'linear-gradient(135deg, #4facfe, #00f2fe)',
                                'linear-gradient(135deg, #43e97b, #38f9d7)'
                            ].map(g => `
                                <button type="button" class="btn btn-sm btn-outline-secondary" data-action="pick-gradient" data-gradient="${g}" style="background:${g}; color:#fff; min-width:48px; border:none;">
                                    &nbsp;
                                </button>
                            `).join('')}
                        </div>
                        <div class="form-text">Pick a preset or paste a custom CSS gradient</div>
                    </div>`;
            default:
                return `<input type="color" class="form-control" name="slideBackgroundValue" value="${value || '#ff6b6b'}">`;
        }
    }

    async handleImageUpload(fileInput) {
        const file = fileInput.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('/api/slides/upload', {
                method: 'POST',
                credentials: 'include',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();
                const hiddenInput = fileInput.parentElement.querySelector('input[name="slideBackgroundValueHidden"]');
                if (hiddenInput) {
                    hiddenInput.value = result.url;
                }
                console.log('Image uploaded:', result.url);
            } else {
                throw new Error('Upload failed');
            }
        } catch (error) {
            console.error('Image upload failed:', error);
            this.showError('Failed to upload image. Please try again.');
        }
    }

    updateBackgroundInput(select) {
        const container = select.closest('.slide-card').querySelector('.background-value-container');
        const type = select.value;
        container.innerHTML = this.getBackgroundInputHTML(type);
    }

    addSlide() {
        const slidesContainer = document.getElementById('slidesContainer');
        if (slidesContainer) {
            const slideHTML = this.getSlideHTML();
            slidesContainer.insertAdjacentHTML('beforeend', slideHTML);
        }
    }

    removeSlide(button) {
        const slideCard = button.closest('.slide-card');
        if (slideCard) {
            slideCard.remove();
        }
    }

    async saveSlides() {
        console.log('saveSlides method called');
        console.log('Current booking ID:', this.currentBookingId);
        
        if (!this.currentBookingId) {
            console.log('No booking selected');
            this.showError('No booking selected. Please select a booking first.');
            return;
        }

        const slidesContainer = document.getElementById('slidesContainer');
        console.log('Slides container:', slidesContainer);
        
        const slideCards = slidesContainer.querySelectorAll('.slide-card');
        console.log('Found slide cards:', slideCards.length);
        
        // Check if any slides have new image uploads that need to be processed first
        const hasNewImages = Array.from(slideCards).some(card => {
            const bgType = card.querySelector('select[name="slideBackgroundType"]').value;
            const fileInput = card.querySelector('input[type="file"]');
            return bgType === 'image' && fileInput && fileInput.files[0];
        });

        if (hasNewImages) {
            console.log('Found slides with new images, uploading them first...');
            // Upload images first
            for (const card of slideCards) {
                const bgType = card.querySelector('select[name="slideBackgroundType"]').value;
                if (bgType === 'image') {
                    const fileInput = card.querySelector('input[type="file"]');
                    if (fileInput && fileInput.files[0]) {
                        console.log('Uploading image for slide...');
                        await this.handleImageUpload(fileInput);
                    }
                }
            }
        }
        
        const slides = Array.from(slideCards).map((card, index) => {
            // Get form data from the form element
            const formData = new FormData(card);
            
            // Handle image uploads - use hidden input if available
            let backgroundValue = formData.get('slideBackgroundValue') || '#ff6b6b';
            const hiddenValue = formData.get('slideBackgroundValueHidden');
            if (hiddenValue) {
                backgroundValue = hiddenValue;
            }
            
            // Ensure background_value is always a string
            if (typeof backgroundValue !== 'string') {
                backgroundValue = String(backgroundValue) || '#ff6b6b';
            }
            
            const slideData = {
                id: card.dataset.slideId || null,
                title: String(formData.get('slideTitle') || ''),
                description: String(formData.get('slideDescription') || ''),
                link_url: String(formData.get('slideLinkUrl') || ''),
                link_title: String(formData.get('slideLinkTitle') || ''),
                background_type: String(formData.get('slideBackgroundType') || 'color'),
                background_value: backgroundValue,
                order: index + 1
            };
            console.log('Slide data:', slideData);
            return slideData;
        });

        console.log('All slides data:', slides);

        try {
            console.log('Sending slides to server...');
            const response = await fetch('/api/slides', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    bookingId: this.currentBookingId,
                    slides: slides
                })
            });

            console.log('Response status:', response.status);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server error:', errorText);
                throw new Error('Failed to save slides');
            }

            console.log('Slides saved successfully');
            this.showSuccess('Slides saved successfully! 🎉');
            
        } catch (error) {
            console.error('Failed to save slides:', error);
            this.showError('Failed to save slides. Please try again.');
        }
    }

    previewSurprise(bookingId) {
        const booking = this.currentBookings.find(b => b.id === bookingId);
        if (!booking) {
            this.showError('Surprise not found');
            return;
        }
        
        const previewUrl = `/preview.html?bookingId=${bookingId}`;
        window.open(previewUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
    }

    async deleteBooking(bookingId) {
        const booking = this.currentBookings.find(b => b.id === bookingId);
        if (!booking) {
            this.showError('Surprise not found');
            return;
        }

        if (!confirm(`Are you sure you want to delete the surprise for ${booking.recipient_name}?`)) {
            return;
        }

        try {
            const response = await fetch(`/api/bookings/${bookingId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('Failed to delete surprise');
            }

            this.showSuccess('Surprise deleted successfully');
            await this.loadBookings();
            
        } catch (error) {
            console.error('Failed to delete booking:', error);
            this.showError('Failed to delete surprise. Please try again.');
        }
    }

    updateStats() {
        // Show counts by bucket:
        // - "totalBookings" tile should reflect FUTURE (pending) bookings only
        // - "activeBookings" tile reflects ACTIVE bookings
        // - "completedBookings" tile reflects COMPLETED bookings
        const pendingBookings = this.currentBookings.filter(b => b.status === 'pending').length;
        const activeBookings = this.currentBookings.filter(b => b.status === 'active').length;
        const completedBookings = this.currentBookings.filter(b => b.status === 'completed').length;

        const totalElement = document.getElementById('totalBookings');
        const activeElement = document.getElementById('activeBookings');
        const completedElement = document.getElementById('completedBookings');

        // Per requirement: the main "Bookings" counter shows only future (pending) items
        if (totalElement) totalElement.textContent = pendingBookings;
        if (activeElement) activeElement.textContent = activeBookings;
        if (completedElement) completedElement.textContent = completedBookings;
    }

    getStatusIcon(status) {
        switch (status) {
            case 'pending': return 'clock';
            case 'active': return 'play';
            case 'completed': return 'check';
            default: return 'question';
        }
    }

    setLoadingState(button, isLoading, text = 'Loading...') {
        if (!button) return;
        
        if (isLoading) {
            button.disabled = true;
            button.innerHTML = `
                <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                ${text}
            `;
        } else {
            button.disabled = false;
            button.innerHTML = button.dataset.originalText || 'Submit';
        }
    }

    showError(message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show';
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            border: none;
            max-width: 400px;
        `;
        alertDiv.innerHTML = `
            <i class="fas fa-exclamation-triangle me-2"></i>${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    showSuccess(message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-success alert-dismissible fade show';
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            border: none;
            max-width: 400px;
        `;
        alertDiv.innerHTML = `
            <i class="fas fa-check-circle me-2"></i>${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 3000);
    }
}

// Initialize dashboard when DOM is ready
let dashboardManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        dashboardManager = new DashboardManager();
        window.dashboardManager = dashboardManager; // Make it globally accessible
    });
} else {
    dashboardManager = new DashboardManager();
    window.dashboardManager = dashboardManager; // Make it globally accessible
}

// Make functions globally accessible for backward compatibility
window.editSlides = (bookingId) => dashboardManager.editSlides(bookingId);
window.previewSurprise = (bookingId) => dashboardManager.previewSurprise(bookingId);
window.deleteBooking = (bookingId) => dashboardManager.deleteBooking(bookingId);
window.addSlide = () => dashboardManager.addSlide();
window.saveSlides = () => dashboardManager.saveSlides();
window.removeSlide = (button) => dashboardManager.removeSlide(button);

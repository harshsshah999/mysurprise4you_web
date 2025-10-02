// Enhanced Dashboard JavaScript
let currentUser = null;
let currentBookingId = null;
let currentBookings = []; // Store bookings globally

// Enhanced template selection with animations
function initializeTemplateSelection() {
    const templateOptions = document.querySelectorAll('.template-option');
    templateOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Remove selected class from all options with animation
            templateOptions.forEach(opt => {
                opt.classList.remove('selected');
                opt.style.transform = '';
            });
            
            // Add selected class to clicked option with animation
            option.classList.add('selected');
            option.style.transform = 'translateY(-4px) scale(1.02)';
            
            // Add haptic feedback if supported
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }
        });
    });
}

// Enhanced loading state management
function setLoadingState(button, isLoading, loadingText = 'Loading...') {
    if (isLoading) {
        button.classList.add('loading');
        button.disabled = true;
        const btnText = button.querySelector('.btn-text');
        if (btnText) {
            btnText.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>${loadingText}`;
        }
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Enhanced error display with animations
function showError(message, type = 'danger') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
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
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// Enhanced success display
function showSuccess(message) {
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
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        color: white;
    `;
    alertDiv.innerHTML = `
        <i class="fas fa-check-circle me-2"></i>${message}
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 3000);
}

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Let auth guard handle authentication checks
        // If auth guard is available, use it; otherwise fall back to manual check
        if (window.authGuard) {
            // Wait a moment for auth guard to initialize
            await new Promise(resolve => setTimeout(resolve, 200));
            
            if (!window.authGuard.requireAuth()) {
                return; // Will redirect to auth page
            }
        } else {
            // Fallback to original auth check
            console.warn('Auth guard not available, using fallback auth check');
            await checkAuth();
        }

        // Initialize date picker
        const dateInput = document.getElementById('bookingDateTime');
        if (!dateInput) {
            console.error('Could not find bookingDateTime input');
            return;
        }

        // Initialize template selection
        initializeTemplateSelection();

        console.log('Initializing Flatpickr...');
        const fp = flatpickr(dateInput, {
            enableTime: true,
            minDate: "today",
            allowInput: true,
            dateFormat: "Y-m-d H:i",
            time_24hr: false,
            defaultHour: 9,
            defaultMinute: 0,
            minuteIncrement: 30,
            disableMobile: false,
            onChange: function(selectedDates, dateStr) {
                console.log('Date selected:', dateStr);
            },
            onOpen: function() {
                console.log('Calendar opened');
            },
            onClose: function() {
                console.log('Calendar closed');
            }
        });
        console.log('Flatpickr initialized successfully');

        // Enhanced form submit handler
        const bookingForm = document.getElementById('bookingForm');
        if (bookingForm) {
            bookingForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const submitButton = bookingForm.querySelector('button[type="submit"]');
                setLoadingState(submitButton, true, 'Creating Surprise...');
                
                try {
                    const dateTimeStr = document.getElementById('bookingDateTime').value;
                    if (!dateTimeStr) {
                        showError('Please select a date and time for your surprise');
                        return;
                    }

                    const recipientName = document.getElementById('recipientName').value.trim();
                    if (!recipientName) {
                        showError('Please enter the recipient\'s name');
                        return;
                    }

                    // Validate date is not in the past (compare dates only, ignore time)
                    const startDate = new Date(dateTimeStr);
                    const today = new Date();
                    
                    // Strip time and compare dates only
                    const startDateOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
                    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                    
                    if (startDateOnly < todayOnly) {
                        showError('Please select today or a future date');
                        return;
                    }

                    const endDate = new Date(startDate);
                    endDate.setHours(endDate.getHours() + 24);
                    
                    const bookingData = {
                        startDate: startDate.toISOString(),
                        endDate: endDate.toISOString(),
                        recipientName: recipientName,
                        hirerName: currentUser?.email
                    };

                    console.log('Creating surprise:', bookingData);
                    
                    const response = await fetch('/api/bookings', {
                        method: 'POST',
                        headers: { 
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        credentials: 'include',
                        body: JSON.stringify(bookingData)
                    });

                    const responseData = await response.json();
                    
                    if (!response.ok) {
                        throw new Error(responseData.message || 'Failed to create surprise');
                    }
                    
                    console.log('Surprise created:', responseData);
                    showSuccess(`Surprise for ${recipientName} created successfully! 🎉`);
                    bookingForm.reset();
                    await loadBookings();
                    updateStats();
                } catch (error) {
                    console.error('Error creating surprise:', error);
                    showError(error.message || 'Failed to create surprise. Please try again.');
                } finally {
                    setLoadingState(submitButton, false);
                }
            });
        }

        // Load initial data
        await loadBookings();
    } catch (error) {
        console.error('Error during initialization:', error);
    }
});

function loadData() {
    // Load bookings
    fetch('/api/bookings', {
        credentials: 'include'
    })
    .then(res => res.json())
    .then(bookings => renderBookings(bookings))
    .catch(console.error);

    // Load surprises
    fetch('/api/surprises', {
        credentials: 'include'
    })
    .then(res => res.json())
    .then(surprises => renderSurprises(surprises))
    .catch(console.error);
}

// ... keep renderBookings, renderSurprises, getStatusBadge the same ...

// Updated slide management
// Make addSlide globally accessible
window.addSlide = function(slideData = null) {
    const slidesContainer = document.getElementById('slidesContainer');
    const slideHTML = `
        <div class="slide-card mb-4 border rounded p-3" data-slide-id="${slideData?.id || ''}">
            <div class="mb-3">
                <label class="form-label">Title</label>
                <input type="text" class="form-control slide-title" value="${slideData?.title || ''}" required>
            </div>
            <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea class="form-control slide-description" rows="3">${slideData?.description || ''}</textarea>
            </div>
            <div class="mb-3">
                <label class="form-label">Link Title</label>
                <input type="text" class="form-control slide-link-title" value="${slideData?.link_title || ''}" placeholder="Optional link text">
            </div>
            <div class="mb-3">
                <label class="form-label">Link URL</label>
                <input type="url" class="form-control slide-link-url" value="${slideData?.link_url || ''}" placeholder="https://example.com">
            </div>
            <div class="mb-3">
                <label class="form-label">Background Type</label>
                <select class="form-control bg-type" onchange="toggleBackgroundInput(this)">
                    <option value="gradient" ${slideData?.background_type === 'gradient' ? 'selected' : ''}>Gradient</option>
                    <option value="image" ${slideData?.background_type === 'image' ? 'selected' : ''}>Image</option>
                    <option value="solid" ${slideData?.background_type === 'solid' ? 'selected' : ''}>Solid Color</option>
                </select>
            </div>
            <div class="mb-3 background-value-container">
                ${getBackgroundInputHTML(slideData?.background_type, slideData?.background_value)}
            </div>
            <button class="btn btn-danger btn-sm" onclick="this.closest('.slide-card').remove()">
                <i class="fas fa-trash"></i> Remove Slide
            </button>
        </div>
    `;
    slidesContainer.insertAdjacentHTML('beforeend', slideHTML);
}

// Get appropriate background input based on type
function getBackgroundInputHTML(type, value) {
    switch(type) {
        case 'image':
            return `
                <div>
                    <input type="file" class="form-control bg-value" accept="image/*" onchange="handleImageUpload(this)">
                    ${value ? `
                        <div class="mt-2">
                            <img src="${value}" class="img-thumbnail" style="max-height: 100px;" data-original-path="${value}">
                            <input type="hidden" class="bg-value-hidden" value="${value}">
                        </div>
                    ` : ''}
                    <div class="upload-progress mt-2 d-none">
                        <div class="progress">
                            <div class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style="width: 0%"></div>
                        </div>
                        <small class="text-muted">Uploading image...</small>
                    </div>
                </div>
            `;
        case 'gradient':
            return `<input type="text" class="form-control bg-value" value="${value || 'linear-gradient(135deg, #FEADA6, #F5EFEF)'}" placeholder="CSS gradient">`;
        case 'solid':
            return `<input type="color" class="form-control bg-value" value="${value || '#FFFFFF'}">`;
        default:
            return `<input type="text" class="form-control bg-value" value="${value || ''}" placeholder="Background value">`;
    }
}

// Toggle background input type
function toggleBackgroundInput(select) {
    const container = select.closest('.slide-card').querySelector('.background-value-container');
    container.innerHTML = getBackgroundInputHTML(select.value);
}

// Edit slides for a booking
// Make editSlides globally accessible
window.editSlides = async function(bookingId) {
    console.log('editSlides called with bookingId:', bookingId);
    try {
        currentBookingId = bookingId;
        const booking = currentBookings.find(b => b.id === bookingId);
        
        console.log('Found booking:', booking);
        
        if (!booking) {
            throw new Error('Booking not found');
        }

        // Show the slides editor
        const slidesEditor = document.getElementById('slidesEditor');
        console.log('Slides editor element:', slidesEditor);
        if (slidesEditor) {
            slidesEditor.classList.remove('d-none');
            console.log('Slides editor shown');
        } else {
            console.error('Slides editor element not found');
        }

        // Update booking info
        const bookingInfo = document.getElementById('selectedBookingInfo');
        bookingInfo.innerHTML = `
            <h5>Editing slides for: ${booking.recipient_name}</h5>
            <p>
                Start: ${new Date(booking.start_date).toLocaleString()}<br>
                End: ${new Date(booking.end_date).toLocaleString()}
            </p>
        `;

        // Set the current template type and reinitialize template selection
        const templateOptions = document.querySelectorAll('.template-option');
        templateOptions.forEach(option => {
            option.classList.remove('selected');
            if (option.dataset.template === booking.template_type) {
                option.classList.add('selected');
            }
        });
        initializeTemplateSelection(); // Reinitialize template selection

        // Clear existing slides
        const slidesContainer = document.getElementById('slidesContainer');
        slidesContainer.innerHTML = '';

        // Fetch existing slides
        const response = await fetch(`/api/slides?bookingId=${bookingId}`, {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Failed to fetch slides');
        }

        const slides = await response.json();
        
        // Add existing slides or a blank one if none exist
        if (slides.length > 0) {
            slides.forEach(slide => addSlide(slide));
        } else {
            addSlide(); // Add one blank slide
        }

        // Scroll to the editor
        slidesEditor.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Failed to load slides:', error);
        alert('Failed to load slides. Please try again.');
    }
}

// Make removeSlide globally accessible
window.removeSlide = function(button) {
    const slideCard = button.closest('.slide-card');
    if (slideCard) {
        slideCard.remove();
    }
}

// Save all slides for current booking
// Make saveSlides globally accessible
window.saveSlides = async function() {
    if (!currentBookingId) {
        alert('No booking selected. Please select a booking first.');
        return;
    }

    try {
        // Show loading state
        const saveButton = document.querySelector('button.btn-success');
        const originalButtonText = saveButton.innerHTML;
        saveButton.disabled = true;
        saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

        // Get the selected template type
        const selectedTemplate = document.querySelector('.template-option.selected');
        if (!selectedTemplate) {
            throw new Error('Please select a template style');
        }
        const templateType = selectedTemplate.dataset.template;

        // Update the booking's template type
        const updateBookingResponse = await fetch(`/api/bookings/${currentBookingId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({ template_type: templateType })
        });

        if (!updateBookingResponse.ok) {
            throw new Error('Failed to update template type');
        }

        const slides = Array.from(document.querySelectorAll('.slide-card')).map((card, index) => {
            const formData = new FormData();
            
            // Add basic slide data
            formData.append('bookingId', currentBookingId);
            formData.append('order', index);
            formData.append('title', card.querySelector('.slide-title').value);
            formData.append('description', card.querySelector('.slide-description').value || '');
            formData.append('link_title', card.querySelector('.slide-link-title').value || '');
            formData.append('link_url', card.querySelector('.slide-link-url').value || '');
            
            const bgType = card.querySelector('.bg-type').value;
            formData.append('backgroundType', bgType);

            if (bgType === 'image') {
                const fileInput = card.querySelector('input[type="file"]');
                const hiddenInput = card.querySelector('.bg-value-hidden');
                
                if (fileInput.files[0]) {
                    // New image uploaded
                    formData.append('image', fileInput.files[0]);
                } else if (hiddenInput && hiddenInput.value) {
                    // Use existing image path
                    formData.append('backgroundValue', hiddenInput.value);
                } else {
                    throw new Error(`Please select an image for slide ${index + 1}`);
                }
            } else {
                // For gradient or solid color
                const bgValue = card.querySelector('.bg-value').value;
                if (!bgValue) {
                    throw new Error(`Please provide a background value for slide ${index + 1}`);
                }
                formData.append('backgroundValue', bgValue);
            }

            const slideId = card.dataset.slideId;
            if (slideId) {
                formData.append('id', slideId);
            }

            return formData;
        });

        // Save each slide with progress tracking
        const totalSlides = slides.length;
        for (let i = 0; i < slides.length; i++) {
            const formData = slides[i];
            saveButton.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Saving slide ${i + 1} of ${totalSlides}...`;
            
            const response = await fetch('/api/slides', {
                method: 'POST',
                credentials: 'include',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to save slide');
            }
        }

        // Reset button state
        saveButton.disabled = false;
        saveButton.innerHTML = originalButtonText;

        alert('Slides saved successfully!');
        await editSlides(currentBookingId); // Refresh the slides view
    } catch (error) {
        console.error('Error saving slides:', error);
        alert(error.message || 'Failed to save slides. Please try again.');
        
        // Reset button state on error
        const saveButton = document.querySelector('button.btn-success');
        saveButton.disabled = false;
        saveButton.innerHTML = '<i class="fas fa-save"></i> Save All Slides';
    }
}

// Check authentication and load user data
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/user', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            window.location.href = '/auth.html';
            return;
        }
        
        currentUser = await response.json();
        console.log('Current user:', currentUser);
        
        // Display user email in navbar
        const userEmailElement = document.getElementById('userEmail');
        if (userEmailElement) {
            userEmailElement.textContent = currentUser.email;
        }
        
    } catch (error) {
        console.error('Auth check failed:', error);
        window.location.href = '/auth.html';
    }
}

// Enhanced load and display bookings
async function loadBookings() {
    try {
        const response = await fetch('/api/bookings', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to load surprises');
        }
        
        currentBookings = await response.json();
        console.log('Loaded surprises:', currentBookings);
        console.log('currentBookings length:', currentBookings.length);
        
        const bookingsList = document.getElementById('bookingsList');
        if (!bookingsList) {
            console.error('Could not find bookingsList element');
            return;
        }

        if (!currentBookings || currentBookings.length === 0) {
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
        
        bookingsList.innerHTML = currentBookings.map(booking => `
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
                                <i class="fas fa-${getStatusIcon(booking.status)} me-1"></i>
                                ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                        </div>
                    </div>
                    <div class="col-md-4 text-end">
                        <div class="btn-group-vertical w-100" role="group">
                            <button class="btn btn-modern btn-sm mb-2" onclick="console.log('Button clicked, calling editSlides with:', ${booking.id}); editSlides(${booking.id});">
                                <i class="fas fa-edit me-2"></i>Design Surprise
                            </button>
                            <button class="btn btn-warning-modern btn-sm mb-2" onclick="previewSurprise(${booking.id})">
                                <i class="fas fa-eye me-2"></i>Preview
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="deleteBooking(${booking.id})">
                                <i class="fas fa-trash me-2"></i>Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        
        updateStats();
    } catch (error) {
        console.error('Failed to load surprises:', error);
        showError('Failed to load surprises. Please try again.');
    }
}

// Update statistics
function updateStats() {
    const totalBookings = currentBookings.length;
    const activeBookings = currentBookings.filter(b => b.status === 'active').length;
    const completedBookings = currentBookings.filter(b => b.status === 'completed').length;
    
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('activeBookings').textContent = activeBookings;
    document.getElementById('completedBookings').textContent = completedBookings;
}

// Get status icon
function getStatusIcon(status) {
    switch (status) {
        case 'pending':
            return 'clock';
        case 'active':
            return 'play';
        case 'completed':
            return 'check';
        default:
            return 'question';
    }
}

// Preview surprise
// Make previewSurprise globally accessible
window.previewSurprise = function(bookingId) {
    const booking = currentBookings.find(b => b.id === bookingId);
    if (!booking) {
        showError('Surprise not found');
        return;
    }
    
    // Open preview in new window
    const previewUrl = `/preview.html?bookingId=${bookingId}`;
    window.open(previewUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
}

// Enhanced delete booking with confirmation
// Make deleteBooking globally accessible
window.deleteBooking = async function(id) {
    const booking = currentBookings.find(b => b.id === id);
    if (!booking) {
        showError('Surprise not found');
        return;
    }
    
    // Create custom confirmation modal
    const confirmModal = document.createElement('div');
    confirmModal.className = 'modal fade';
    confirmModal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content" style="border-radius: 16px; border: none; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
                <div class="modal-header" style="border: none; padding: 2rem 2rem 1rem;">
                    <h5 class="modal-title fw-bold">
                        <i class="fas fa-exclamation-triangle text-warning me-2"></i>
                        Delete Surprise?
                    </h5>
                </div>
                <div class="modal-body" style="padding: 1rem 2rem;">
                    <p>Are you sure you want to delete the surprise for <strong>${booking.recipient_name}</strong>?</p>
                    <p class="text-muted small">This action cannot be undone.</p>
                </div>
                <div class="modal-footer" style="border: none; padding: 1rem 2rem 2rem;">
                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">
                        <i class="fas fa-times me-2"></i>Cancel
                    </button>
                    <button type="button" class="btn btn-danger" id="confirmDelete">
                        <i class="fas fa-trash me-2"></i>Delete Surprise
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(confirmModal);
    const modal = new bootstrap.Modal(confirmModal);
    modal.show();
    
    // Handle delete confirmation
    document.getElementById('confirmDelete').addEventListener('click', async () => {
        try {
            setLoadingState(document.getElementById('confirmDelete'), true, 'Deleting...');
            
            const response = await fetch(`/api/bookings/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('Failed to delete surprise');
            }

            showSuccess('Surprise deleted successfully');
            await loadBookings();
            modal.hide();
        } catch (error) {
            console.error('Error deleting surprise:', error);
            showError('Failed to delete surprise. Please try again.');
        } finally {
            setLoadingState(document.getElementById('confirmDelete'), false);
        }
    });
    
    // Clean up modal when hidden
    confirmModal.addEventListener('hidden.bs.modal', () => {
        confirmModal.remove();
    });
}

// Helper function to get status color
function getStatusColor(status) {
    switch (status) {
        case 'pending':
            return 'warning';
        case 'active':
            return 'success';
        case 'completed':
            return 'info';
        default:
            return 'secondary';
    }
}

// Handle logout using auth guard
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            if (window.authGuard) {
                await window.authGuard.logout();
            }
        });
    }
});

// Get background value based on type
function getBackgroundValue(card, type) {
    switch(type) {
        case 'image':
            const fileInput = card.querySelector('input[type="file"]');
            const hiddenInput = card.querySelector('.bg-value-hidden');
            
            if (fileInput.files[0]) {
                // New image uploaded
                return fileInput.files[0];
            } else if (hiddenInput && hiddenInput.value) {
                // Use existing image path
                return hiddenInput.value;
            }
            return null;
        case 'gradient':
        case 'solid':
            return card.querySelector('.bg-value').value;
        default:
            return null;
    }
}

// Handle individual image upload
async function handleImageUpload(input) {
    const file = input.files[0];
    if (!file) return;

    const slideCard = input.closest('.slide-card');
    const progressContainer = slideCard.querySelector('.upload-progress');
    const progressBar = progressContainer.querySelector('.progress-bar');
    const existingImage = slideCard.querySelector('.img-thumbnail');
    const hiddenInput = slideCard.querySelector('.bg-value-hidden');

    try {
        // Show progress container
        progressContainer.classList.remove('d-none');
        progressBar.style.width = '0%';

        // Create FormData
        const formData = new FormData();
        formData.append('image', file);
        formData.append('bookingId', currentBookingId);
        formData.append('title', slideCard.querySelector('.slide-title').value || 'Untitled Slide');
        formData.append('description', slideCard.querySelector('.slide-description').value || '');
        formData.append('backgroundType', 'image');
        formData.append('order', Array.from(document.querySelectorAll('.slide-card')).indexOf(slideCard));

        // Upload image using the slides endpoint
        const response = await fetch('/api/slides', {
            method: 'POST',
            credentials: 'include',
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to upload image');
        }

        const slide = await response.json();
        
        // Update progress to 100%
        progressBar.style.width = '100%';

        // Update image preview
        if (existingImage) {
            existingImage.src = slide.background_value;
            existingImage.dataset.originalPath = slide.background_value;
        } else {
            const newImage = document.createElement('img');
            newImage.src = slide.background_value;
            newImage.className = 'img-thumbnail mt-2';
            newImage.style.maxHeight = '100px';
            newImage.dataset.originalPath = slide.background_value;
            input.parentNode.insertBefore(newImage, progressContainer);
        }

        // Update hidden input
        if (hiddenInput) {
            hiddenInput.value = slide.background_value;
        } else {
            const newHiddenInput = document.createElement('input');
            newHiddenInput.type = 'hidden';
            newHiddenInput.className = 'bg-value-hidden';
            newHiddenInput.value = slide.background_value;
            input.parentNode.appendChild(newHiddenInput);
        }

        // Update slide ID if it's a new slide
        if (!slideCard.dataset.slideId) {
            slideCard.dataset.slideId = slide.id;
        }

        // Hide progress container after a short delay
        setTimeout(() => {
            progressContainer.classList.add('d-none');
        }, 1000);

    } catch (error) {
        console.error('Error uploading image:', error);
        alert('Failed to upload image. Please try again.');
        input.value = ''; // Clear the file input
        progressContainer.classList.add('d-none');
    }
}
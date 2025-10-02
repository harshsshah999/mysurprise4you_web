// Dashboard Analytics and Insights
class DashboardAnalytics {
    constructor() {
        this.analytics = {
            pageViews: 0,
            interactions: 0,
            errors: 0,
            userActions: []
        };
        this.init();
    }

    init() {
        this.trackPageView();
        this.trackInteractions();
        this.trackErrors();
        this.trackUserActions();
        this.setupPerformanceMonitoring();
    }

    trackPageView() {
        this.analytics.pageViews++;
        this.logEvent('page_view', {
            page: 'dashboard',
            timestamp: Date.now(),
            userAgent: navigator.userAgent
        });
    }

    trackInteractions() {
        // Track button clicks
        document.addEventListener('click', (e) => {
            if (e.target.matches('button, .btn, [role="button"]')) {
                this.analytics.interactions++;
                this.logEvent('button_click', {
                    element: e.target.className,
                    text: e.target.textContent.trim(),
                    timestamp: Date.now()
                });
            }
        });

        // Track form submissions
        document.addEventListener('submit', (e) => {
            this.logEvent('form_submit', {
                formId: e.target.id,
                timestamp: Date.now()
            });
        });

        // Track template selections
        document.addEventListener('click', (e) => {
            if (e.target.closest('.template-option')) {
                const template = e.target.closest('.template-option').dataset.template;
                this.logEvent('template_selected', {
                    template: template,
                    timestamp: Date.now()
                });
            }
        });
    }

    trackErrors() {
        window.addEventListener('error', (e) => {
            this.analytics.errors++;
            this.logEvent('javascript_error', {
                message: e.message,
                filename: e.filename,
                lineno: e.lineno,
                timestamp: Date.now()
            });
        });

        window.addEventListener('unhandledrejection', (e) => {
            this.analytics.errors++;
            this.logEvent('promise_rejection', {
                reason: e.reason,
                timestamp: Date.now()
            });
        });
    }

    trackUserActions() {
        // Track slide additions
        window.addEventListener('slideAdded', (e) => {
            this.logEvent('slide_added', {
                bookingId: e.detail.bookingId,
                timestamp: Date.now()
            });
        });

        // Track slide saves
        window.addEventListener('slidesSaved', (e) => {
            this.logEvent('slides_saved', {
                bookingId: e.detail.bookingId,
                slideCount: e.detail.slideCount,
                timestamp: Date.now()
            });
        });

        // Track booking creation
        window.addEventListener('bookingCreated', (e) => {
            this.logEvent('booking_created', {
                recipientName: e.detail.recipientName,
                startDate: e.detail.startDate,
                timestamp: Date.now()
            });
        });
    }

    setupPerformanceMonitoring() {
        // Track page load performance
        window.addEventListener('load', () => {
            const perfData = performance.getEntriesByType('navigation')[0];
            this.logEvent('page_performance', {
                loadTime: perfData.loadEventEnd - perfData.loadEventStart,
                domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                timestamp: Date.now()
            });
        });

        // Track API response times
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            const start = performance.now();
            try {
                const response = await originalFetch(...args);
                const end = performance.now();
                
                this.logEvent('api_call', {
                    url: args[0],
                    method: args[1]?.method || 'GET',
                    status: response.status,
                    responseTime: end - start,
                    timestamp: Date.now()
                });
                
                return response;
            } catch (error) {
                const end = performance.now();
                this.logEvent('api_error', {
                    url: args[0],
                    method: args[1]?.method || 'GET',
                    error: error.message,
                    responseTime: end - start,
                    timestamp: Date.now()
                });
                throw error;
            }
        };
    }

    logEvent(eventName, data) {
        const event = {
            event: eventName,
            data: data,
            sessionId: this.getSessionId(),
            userId: this.getUserId()
        };
        
        this.analytics.userActions.push(event);
        
        // Send to analytics service (in production)
        if (typeof gtag !== 'undefined') {
            gtag('event', eventName, data);
        }
        
        // Store locally for debugging
        console.log('Analytics Event:', event);
    }

    getSessionId() {
        let sessionId = sessionStorage.getItem('analytics_session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('analytics_session_id', sessionId);
        }
        return sessionId;
    }

    getUserId() {
        // Get user ID from the current user object
        return window.currentUser?.id || 'anonymous';
    }

    // Get analytics summary
    getSummary() {
        return {
            ...this.analytics,
            sessionDuration: this.getSessionDuration(),
            mostUsedTemplates: this.getMostUsedTemplates(),
            averageResponseTime: this.getAverageResponseTime()
        };
    }

    getSessionDuration() {
        const startTime = sessionStorage.getItem('session_start_time');
        if (startTime) {
            return Date.now() - parseInt(startTime);
        }
        return 0;
    }

    getMostUsedTemplates() {
        const templateEvents = this.analytics.userActions.filter(
            action => action.event === 'template_selected'
        );
        
        const templateCounts = {};
        templateEvents.forEach(event => {
            const template = event.data.template;
            templateCounts[template] = (templateCounts[template] || 0) + 1;
        });
        
        return Object.entries(templateCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3);
    }

    getAverageResponseTime() {
        const apiEvents = this.analytics.userActions.filter(
            action => action.event === 'api_call'
        );
        
        if (apiEvents.length === 0) return 0;
        
        const totalTime = apiEvents.reduce((sum, event) => sum + event.data.responseTime, 0);
        return totalTime / apiEvents.length;
    }

    // Export analytics data
    exportData() {
        const data = {
            summary: this.getSummary(),
            events: this.analytics.userActions,
            timestamp: Date.now()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dashboard-analytics-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize analytics when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardAnalytics = new DashboardAnalytics();
    
    // Store session start time
    if (!sessionStorage.getItem('session_start_time')) {
        sessionStorage.setItem('session_start_time', Date.now().toString());
    }
});

// Enhanced slide management with analytics
function addSlide(slideData = null) {
    const slidesContainer = document.getElementById('slidesContainer');
    const slideHTML = `
        <div class="slide-card" data-slide-id="${slideData?.id || ''}">
            <div class="card-header d-flex justify-content-between align-items-center mb-3">
                <h5 class="mb-0">
                    <i class="fas fa-image me-2"></i>Slide ${slidesContainer.children.length + 1}
                </h5>
                <button class="btn btn-outline-danger btn-sm" onclick="this.closest('.slide-card').remove()">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label fw-bold">
                            <i class="fas fa-heading me-2"></i>Title
                        </label>
                        <input type="text" class="form-control form-control-modern slide-title" 
                               value="${slideData?.title || ''}" 
                               placeholder="Enter slide title" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-bold">
                            <i class="fas fa-align-left me-2"></i>Description
                        </label>
                        <textarea class="form-control form-control-modern slide-description" 
                                  rows="3" placeholder="Enter slide description">${slideData?.description || ''}</textarea>
                    </div>
                </div>
                
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label fw-bold">
                            <i class="fas fa-link me-2"></i>Link Title
                        </label>
                        <input type="text" class="form-control form-control-modern slide-link-title" 
                               value="${slideData?.link_title || ''}" 
                               placeholder="Optional link text">
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-bold">
                            <i class="fas fa-external-link-alt me-2"></i>Link URL
                        </label>
                        <input type="url" class="form-control form-control-modern slide-link-url" 
                               value="${slideData?.link_url || ''}" 
                               placeholder="https://example.com">
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label class="form-label fw-bold">
                            <i class="fas fa-palette me-2"></i>Background Type
                        </label>
                        <select class="form-control form-control-modern bg-type" onchange="toggleBackgroundInput(this)">
                            <option value="gradient" ${slideData?.background_type === 'gradient' ? 'selected' : ''}>Gradient</option>
                            <option value="image" ${slideData?.background_type === 'image' ? 'selected' : ''}>Image</option>
                            <option value="solid" ${slideData?.background_type === 'solid' ? 'selected' : ''}>Solid Color</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3 background-value-container">
                        ${getBackgroundInputHTML(slideData?.background_type, slideData?.background_value)}
                    </div>
                </div>
            </div>
        </div>
    `;
    slidesContainer.insertAdjacentHTML('beforeend', slideHTML);
    
    // Track slide addition
    window.dispatchEvent(new CustomEvent('slideAdded', {
        detail: { bookingId: currentBookingId }
    }));
}

// Export analytics data function
function exportAnalytics() {
    if (window.dashboardAnalytics) {
        window.dashboardAnalytics.exportData();
    }
}

// Show analytics summary
function showAnalyticsSummary() {
    if (!window.dashboardAnalytics) return;
    
    const summary = window.dashboardAnalytics.getSummary();
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content" style="border-radius: 16px; border: none;">
                <div class="modal-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none;">
                    <h5 class="modal-title">
                        <i class="fas fa-chart-line me-2"></i>Dashboard Analytics
                    </h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body p-4">
                    <div class="row g-4">
                        <div class="col-md-3">
                            <div class="stats-card text-center">
                                <div class="stats-number">${summary.pageViews}</div>
                                <div class="stats-label">Page Views</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stats-card text-center">
                                <div class="stats-number">${summary.interactions}</div>
                                <div class="stats-label">Interactions</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stats-card text-center">
                                <div class="stats-number">${summary.errors}</div>
                                <div class="stats-label">Errors</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stats-card text-center">
                                <div class="stats-number">${Math.round(summary.sessionDuration / 1000)}s</div>
                                <div class="stats-label">Session Time</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-4">
                        <h6>Most Used Templates:</h6>
                        <ul class="list-unstyled">
                            ${summary.mostUsedTemplates.map(([template, count]) => 
                                `<li><i class="fas fa-${template === 'immersive' ? 'expand' : template === 'split' ? 'columns' : 'heart'} me-2"></i>${template}: ${count} times</li>`
                            ).join('')}
                        </ul>
                    </div>
                    
                    <div class="mt-4">
                        <h6>Performance:</h6>
                        <p>Average API Response Time: ${Math.round(summary.averageResponseTime)}ms</p>
                    </div>
                </div>
                <div class="modal-footer" style="border: none;">
                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-modern" onclick="exportAnalytics()">
                        <i class="fas fa-download me-2"></i>Export Data
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        modal.remove();
    });
}

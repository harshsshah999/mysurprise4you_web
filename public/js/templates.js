 /**
 * Template System
 * 
 * This file implements a template system using the Strategy pattern.
 * Each template is a separate strategy that can be easily added or modified.
 */

// Security: HTML escaping function
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Security: URL validation
function isValidUrl(string) {
    if (!string || typeof string !== 'string') return false;
    
    // Allow URLs that start with http/https or common protocols
    if (string.startsWith('http://') || string.startsWith('https://') || 
        string.startsWith('mailto:') || string.startsWith('tel:')) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }
    
    // Allow URLs that look like domains (contain dots and don't contain spaces)
    if (string.includes('.') && !string.includes(' ') && string.length > 3) {
        try {
            new URL('https://' + string);
            return true;
        } catch (_) {
            return false;
        }
    }
    
    return false;
}

// Template Interface
class Template {
    constructor() {
        if (this.constructor === Template) {
            throw new Error("Template is an abstract class and cannot be instantiated directly.");
        }
    }

    // Render a slide with this template
    renderSlide(slide) {
        throw new Error("Method 'renderSlide' must be implemented by subclasses.");
    }

    // Get CSS classes for this template
    getContainerClasses() {
        throw new Error("Method 'getContainerClasses' must be implemented by subclasses.");
    }
}

// Immersive Template Implementation
class ImmersiveTemplate extends Template {
    renderSlide(slide) {
        const safeTitle = escapeHtml(slide.title || '');
        const safeDescription = escapeHtml(slide.description || '');
        const safeLinkUrl = slide.link_url && isValidUrl(slide.link_url) ? escapeHtml(slide.link_url) : '';
        const safeLinkTitle = escapeHtml(slide.link_title || '');
        
        return `
            <h1 class="slide-title">${safeTitle}</h1>
            <p class="slide-description">${safeDescription}</p>
            ${safeLinkUrl && safeLinkTitle ? `
                <a href="${safeLinkUrl}" class="slide-link" target="_blank" rel="noopener noreferrer">
                    ${safeLinkTitle}
                </a>
            ` : ''}
        `;
    }

    getContainerClasses() {
        return 'immersive-template';
    }
}

// Split Template Implementation
class SplitTemplate extends Template {
    renderSlide(slide) {
        const safeTitle = escapeHtml(slide.title || '');
        const safeDescription = escapeHtml(slide.description || '');
        const safeLinkUrl = slide.link_url && isValidUrl(slide.link_url) ? escapeHtml(slide.link_url) : '';
        const safeLinkTitle = escapeHtml(slide.link_title || '');
        const safeBackgroundValue = escapeHtml(slide.background_value || '');
        
        return `
            <div class="split-content">
                <div class="split-text">
                    <h1 class="slide-title">${safeTitle}</h1>
                    <p class="slide-description">${safeDescription}</p>
                    ${safeLinkUrl && safeLinkTitle ? `
                        <a href="${safeLinkUrl}" class="slide-link" target="_blank" rel="noopener noreferrer">
                            ${safeLinkTitle}
                        </a>
                    ` : ''}
                </div>
                <div class="split-image-container">
                    <div class="split-image" style="background-image: url('${safeBackgroundValue}')"></div>
                </div>
            </div>
        `;
    }

    getContainerClasses() {
        return 'split-template';
    }
}

// Valentine Template Implementation - Clean Romantic Design
class ValentineTemplate extends Template {
    renderSlide(slide) {
        const safeTitle = escapeHtml(slide.title || '');
        const safeDescription = escapeHtml(slide.description || '');
        const safeLinkUrl = slide.link_url && isValidUrl(slide.link_url) ? escapeHtml(slide.link_url) : '';
        const safeLinkTitle = escapeHtml(slide.link_title || '');
        const safeBackgroundValue = escapeHtml(slide.background_value || '');
        
        return `
            <div class="valentine-slide">
                <div class="valentine-background">
                    ${slide.background_type === 'image' ? `
                        <div class="valentine-bg-image" style="background-image: url('${safeBackgroundValue}')"></div>
                        <div class="valentine-bg-overlay"></div>
                    ` : `
                        <div class="valentine-bg-color" style="background: ${safeBackgroundValue}"></div>
                    `}
                    <div class="valentine-hearts">
                        <div class="heart heart-1">💕</div>
                        <div class="heart heart-2">💖</div>
                        <div class="heart heart-3">💗</div>
                    </div>
                </div>
                
                <div class="valentine-content">
                    <div class="valentine-card">
                        <div class="valentine-header">
                            <div class="valentine-icon">
                                <i class="fas fa-heart"></i>
                            </div>
                            <h1 class="valentine-title">${safeTitle}</h1>
                        </div>
                        
                        <div class="valentine-body">
                            <p class="valentine-description">${safeDescription}</p>
                            ${safeLinkUrl && safeLinkTitle ? `
                                <a href="${safeLinkUrl}" class="valentine-button" target="_blank" rel="noopener noreferrer">
                                    <span class="button-text">${safeLinkTitle}</span>
                                    <i class="fas fa-arrow-right button-icon"></i>
                                </a>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getContainerClasses() {
        return 'valentine-template clean-valentine';
    }
}

// Template Factory
class TemplateFactory {
    static getTemplate(templateType) {
        switch (templateType) {
            case 'valentine':
                return new ValentineTemplate();
            case 'split':
                return new SplitTemplate();
            case 'immersive':
            default:
                return new ImmersiveTemplate();
        }
    }
}

// Export the template factory
window.TemplateFactory = TemplateFactory; 
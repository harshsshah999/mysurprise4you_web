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
        // Allow minimal inline HTML (sup, br) for exact sample formatting
        const rawDescription = slide.description || '';
        const sanitizedDescription = (rawDescription + '')
            .replace(/<(?!\/?(sup|br)\b)[^>]*>/gi, '') // strip tags except sup, br
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/&lt;(\/?)sup&gt;/gi, '<$1sup>')
            .replace(/&lt;br\s*\/?&gt;/gi, '<br>');
        const safeLinkUrl = slide.link_url && isValidUrl(slide.link_url) ? escapeHtml(slide.link_url) : '';
        const safeLinkTitle = escapeHtml(slide.link_title || '');
        const safeBackgroundValue = escapeHtml(slide.background_value || '');

        // Page background is fixed to the sample's theme color for exact match
        const pageBg = '#F06D6D';

        // Decide main image: only if image or url
        const mainImage = (slide.background_type === 'image' || slide.background_type === 'url')
            ? `<img src="${safeBackgroundValue}" alt="Slide visual" class="val-v2-img" />`
            : '';

        return `
            <div class="valentine-v2" style="background:${pageBg}">
                <!-- Decorative elements -->
                <div class="val-v2-decor val-v2-arrow-tl">
                    <svg viewBox="0 0 50 50"><path d="M5 25 L45 25 M5 25 L15 15 M5 25 L15 35" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </div>
                <div class="val-v2-decor val-v2-sunburst-tr">
                    <svg viewBox="0 0 100 100">${Array.from({length:16}).map((_,i)=>`<line x1="50" y1="50" x2="${50 + 40 * Math.cos((i * Math.PI) / 8)}" y2="${50 + 40 * Math.sin((i * Math.PI) / 8)}" stroke="currentColor" stroke-width="2" />`).join('')}</svg>
                </div>
                <div class="val-v2-dots-top">${Array.from({length:32}).map(()=>`<span></span>`).join('')}</div>
                <div class="val-v2-decor val-v2-cross-l1"><svg viewBox="0 0 30 30"><line x1="15" y1="5" x2="15" y2="25" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="5" y1="15" x2="25" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></div>
                <div class="val-v2-decor val-v2-cross-l2"><svg viewBox="0 0 30 30"><line x1="15" y1="5" x2="15" y2="25" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="5" y1="15" x2="25" y2="15" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></div>
                <div class="val-v2-decor val-v2-star-r1"><svg viewBox="0 0 24 24"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/></svg></div>
                <div class="val-v2-decor val-v2-star-r2"><svg viewBox="0 0 24 24"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/></svg></div>
                <div class="val-v2-decor val-v2-star-r3"><svg viewBox="0 0 24 24"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/></svg></div>
                <div class="val-v2-decor val-v2-arrow-br"><svg viewBox="0 0 50 50"><path d="M5 25 L45 25 M45 25 L35 15 M45 25 L35 35" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
                <div class="val-v2-decor val-v2-star-bl"><svg viewBox="0 0 24 24"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/></svg></div>
                <div class="val-v2-decor val-v2-star-br"><svg viewBox="0 0 24 24"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/></svg></div>

                <!-- Main content -->
                <div class="val-v2-inner">
                    <header class="val-v2-header">
                        <div class="val-v2-brand"><span class="val-v2-heart">❤</span><span>Lovebird</span></div>
                        <div class="val-v2-badge"></div>
                        <div class="val-v2-tag"><span class="val-v2-heart">❤</span><span>#Valentine'sday</span></div>
                    </header>

                    <div class="val-v2-title">
                        <h1>${safeTitle || 'HAPPY VALENTINE\'S DAY'}</h1>
                        ${sanitizedDescription ? `<p>${sanitizedDescription}</p>` : ''}
                    </div>

                    ${mainImage ? `<div class="val-v2-image">${mainImage}</div>` : ''}

                    <div class="val-v2-actions">
                        <button class="val-v2-action-btn">
                            <svg viewBox="0 0 24 24" width="48" height="48" stroke="white" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M14 9V5a3 3 0 0 0-3-3l-1 7H5a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h8l6-9V9h-5z" />
                            </svg>
                            <span>Like</span>
                        </button>
                        <button class="val-v2-action-btn">
                            <svg viewBox="0 0 24 24" width="48" height="48" stroke="white" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
                                <polyline points="16 6 12 2 8 6" />
                                <line x1="12" y1="2" x2="12" y2="15" />
                            </svg>
                            <span>Share</span>
                        </button>
                        ${safeLinkUrl && safeLinkTitle ? `
                            <a href="${safeLinkUrl}" target="_blank" rel="noopener noreferrer" class="valentine-button">
                                <span class="button-text">${safeLinkTitle}</span>
                                <span class="button-icon">→</span>
                            </a>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    getContainerClasses() {
        return 'valentine-template clean-valentine';
    }
}

// Birthday Template (Lovebird-style birthday)
class BirthdayTemplate extends Template {
    renderSlide(slide) {
        const safeTitle = escapeHtml(slide.title || '');
        const rawDescription = slide.description || '';
        const sanitizedDescription = (rawDescription + '')
            .replace(/<(?!\/?(sup|br)\b)[^>]*>/gi, '')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/&lt;(\/?)sup&gt;/gi, '<$1sup>')
            .replace(/&lt;br\s*\/?&gt;/gi, '<br>');
        const safeLinkUrl = slide.link_url && isValidUrl(slide.link_url) ? escapeHtml(slide.link_url) : '';
        const safeLinkTitle = escapeHtml(slide.link_title || '');
        const safeBackgroundValue = escapeHtml(slide.background_value || '');

        const pageBg = '#4F46E5';
        const mainImage = (slide.background_type === 'image' || slide.background_type === 'url')
            ? `<img src="${safeBackgroundValue}" alt="Slide visual" class="bday-v2-img" />`
            : '';

        return `
            <div class="birthday-v2" style="background:${pageBg}">
                <div class="bday-v2-confetti bday-v2-confetti-tl"></div>
                <div class="bday-v2-confetti bday-v2-confetti-tr"></div>
                <div class="bday-v2-dots-top">${Array.from({length:32}).map(()=>`<span></span>`).join('')}</div>
                <div class="bday-v2-balloon bday-v2-balloon-l"></div>
                <div class="bday-v2-balloon bday-v2-balloon-r"></div>

                <div class="bday-v2-inner">
                    <header class="bday-v2-header">
                        <div class="bday-v2-brand"><span class="bday-v2-cake">🎂</span><span>Birthday</span></div>
                        <div class="bday-v2-badge"></div>
                        <div class="bday-v2-tag"><span class="bday-v2-cake">🎉</span><span>#HappyBirthday</span></div>
                    </header>

                    <div class="bday-v2-title">
                        <h1>${safeTitle || 'HAPPY BIRTHDAY'}</h1>
                        ${sanitizedDescription ? `<p>${sanitizedDescription}</p>` : ''}
                    </div>

                    ${mainImage ? `<div class="bday-v2-image">${mainImage}</div>` : ''}

                    <div class="bday-v2-actions">
                        <button class="bday-v2-action-btn">
                            <svg viewBox="0 0 24 24" width="48" height="48" stroke="white" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M14 9V5a3 3 0 0 0-3-3l-1 7H5a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h8l6-9V9h-5z" />
                            </svg>
                            <span>Like</span>
                        </button>
                        <button class="bday-v2-action-btn">
                            <svg viewBox="0 0 24 24" width="48" height="48" stroke="white" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
                                <polyline points="16 6 12 2 8 6" />
                                <line x1="12" y1="2" x2="12" y2="15" />
                            </svg>
                            <span>Share</span>
                        </button>
                        ${safeLinkUrl && safeLinkTitle ? `
                            <a href="${safeLinkUrl}" target="_blank" rel="noopener noreferrer" class="bday-button">
                                <span class="button-text">${safeLinkTitle}</span>
                                <span class="button-icon">→</span>
                            </a>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    getContainerClasses() {
        return 'birthday-template';
    }
}
// Template Factory
class TemplateFactory {
    static getTemplate(templateType) {
        switch (templateType) {
            case 'birthday':
                return new BirthdayTemplate();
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
/* ==========================================================================
   HOTEL RIALTO SUITE — JavaScript vanilla ligero
   Interacciones: WhatsApp flow, lightbox galería, modal reserva, nav móvil
   ========================================================================== */

// --- CONSTANTES ---
const WHATSAPP_NUMBER = "573226156261"; // Número centralizado actualizado

// Datos de habitaciones para el modal
const ROOM_DATA = {
    economica: {
        name: "Habitación Matrimonial Económica",
        price: "40000 COP/noche",
        features: "cama doble, TV, Wi-Fi, agua caliente, restaurante"
    },
    suite: {
        name: "Habitación Matrimonial Tipo Suite",
        price: "50000 COP/noche",
        features: "cama doble, TV, Wi-Fi, agua caliente, restaurante, coordinacion traslado aeropuerto"
    }
};

/**
 * Abre WhatsApp en nueva pestaña con mensaje prellenado
 * Centraliza toda la lógica de generación de URL para evitar texto codificado raro
 * @param {string} mensaje - Texto ASCII puro (sin tildes, sin %20 ni %0A a mano)
 */
function abrirWhatsApp(mensaje) {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank", "noopener,noreferrer");
}

/**
 * Mensaje para reserva desde el modal (formato ASCII, sin tildes)
 */
function generarMensajeReserva(habitacion, fecha, aeropuerto) {
    const mensajes = [
        "Hola, quiero reservar en Hotel Rialto Suite:",
        `- Habitacion: ${habitacion}`,
        `- Fecha de llegada: ${fecha || "Por confirmar"}`,
        `- Traslado al aeropuerto: ${aeropuerto ? "Si" : "No"}`,
        "Me confirman disponibilidad por favor?"
    ];
    return mensajes.join("\n");
}

/**
 * Mensaje para consultas directas (navbar, hero, banner carnaval, botón flotante)
 */
function generarMensajeConsulta() {
    return "Hola, quiero consultar disponibilidad y tarifas en Hotel Rialto Suite.";
}

/**
 * Trap focus dentro de un modal (accesibilidad)
 */
function trapFocus(element) {
    const focusableElements = element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    function handleTab(e) {
        if (e.key !== 'Tab') return;

        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    element.addEventListener('keydown', handleTab);
    return () => element.removeEventListener('keydown', handleTab);
}

// ==========================================================================
// NAVEGACIÓN MÓVIL
// ==========================================================================

function initMobileNav() {
    const toggle = document.querySelector('.main-nav__toggle');
    const mobileMenu = document.querySelector('.main-nav__mobile');
    const mobileLinks = mobileMenu?.querySelectorAll('.main-nav__mobile-link, .main-nav__mobile-cta');

    if (!toggle || !mobileMenu) return;

    let isOpen = false;

    function openMenu() {
        isOpen = true;
        toggle.setAttribute('aria-expanded', 'true');
        mobileMenu.style.display = 'block';
        // Animación de entrada
        requestAnimationFrame(() => {
            mobileMenu.style.opacity = '1';
            mobileMenu.style.transform = 'translateY(0)';
        });
        document.body.style.overflow = 'hidden';
        // Focus en primer enlace
        const firstLink = mobileMenu.querySelector('.main-nav__mobile-link');
        firstLink?.focus();
    }

    function closeMenu() {
        isOpen = false;
        toggle.setAttribute('aria-expanded', 'false');
        mobileMenu.style.opacity = '0';
        mobileMenu.style.transform = 'translateY(-10px)';
        setTimeout(() => {
            if (!isOpen) mobileMenu.style.display = 'none';
        }, 250);
        document.body.style.overflow = '';
    }

    function toggleMenu() {
        if (isOpen) closeMenu();
        else openMenu();
    }

    toggle.addEventListener('click', toggleMenu);

    // Cerrar al click en enlaces
    mobileLinks?.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Cerrar al click fuera
    document.addEventListener('click', (e) => {
        if (isOpen && !toggle.contains(e.target) && !mobileMenu.contains(e.target)) {
            closeMenu();
        }
    });

    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) closeMenu();
    });

    // Estilos iniciales para animación
    mobileMenu.style.opacity = '0';
    mobileMenu.style.transform = 'translateY(-10px)';
    mobileMenu.style.transition = 'opacity 250ms ease, transform 250ms ease';
}

// ==========================================================================
// LIGHTBOX GALERÍA
// ==========================================================================

function initGalleryLightbox() {
    const galleryItems = document.querySelectorAll('.gallery__item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const overlay = lightbox?.querySelector('.lightbox__overlay');

    if (!lightbox || galleryItems.length === 0) return;

    let currentIndex = 0;
    const images = Array.from(galleryItems).map(item => ({
        src: item.dataset.image || item.querySelector('img')?.src,
        alt: item.querySelector('img')?.alt || '',
        caption: item.querySelector('.gallery__caption')?.textContent || ''
    })).filter(img => img.src);

    function openLightbox(index) {
        if (index < 0 || index >= images.length) return;
        currentIndex = index;
        updateLightbox();
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        // Focus en botón cerrar para accesibilidad
        setTimeout(() => closeBtn?.focus(), 100);
        // Trap focus
        lightbox._focusTrap = trapFocus(lightbox);
    }

    function closeLightbox() {
        lightbox.hidden = true;
        document.body.style.overflow = '';
        if (lightbox._focusTrap) lightbox._focusTrap();
    }

    function updateLightbox() {
        const img = images[currentIndex];
        lightboxImage.src = img.src;
        lightboxImage.alt = img.alt;
        lightboxCaption.textContent = img.caption;
        // Actualizar estado de botones nav
        prevBtn.style.opacity = currentIndex === 0 ? '0.3' : '1';
        prevBtn.style.pointerEvents = currentIndex === 0 ? 'none' : 'auto';
        nextBtn.style.opacity = currentIndex === images.length - 1 ? '0.3' : '1';
        nextBtn.style.pointerEvents = currentIndex === images.length - 1 ? 'none' : 'auto';
    }

    function navigate(direction) {
        const newIndex = currentIndex + direction;
        if (newIndex >= 0 && newIndex < images.length) {
            openLightbox(newIndex);
        }
    }

    // Event listeners
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => openLightbox(index));
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });
    });

    closeBtn?.addEventListener('click', closeLightbox);
    overlay?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', () => navigate(-1));
    nextBtn?.addEventListener('click', () => navigate(1));

    // Navegación por teclado
    document.addEventListener('keydown', (e) => {
        if (lightbox.hidden) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') navigate(-1);
        if (e.key === 'ArrowRight') navigate(1);
    });

    // Preload imágenes adyacentes
    function preloadAdjacent() {
        [currentIndex - 1, currentIndex + 1].forEach(idx => {
            if (idx >= 0 && idx < images.length) {
                const link = document.createElement('link');
                link.rel = 'preload';
                link.as = 'image';
                link.href = images[idx].src;
                document.head.appendChild(link);
            }
        });
    }

    // Exponer para uso externo si se necesita
    window.lightbox = { open: openLightbox, close: closeLightbox };
}

// ==========================================================================
// MODAL RESERVA RÁPIDA
// ==========================================================================

function initBookingModal() {
    const modal = document.getElementById('booking-modal');
    const form = document.getElementById('booking-form');
    const closeBtn = document.getElementById('booking-modal-close');
    const cancelBtn = document.getElementById('booking-modal-cancel');
    const overlay = modal?.querySelector('.booking-modal__overlay');
    const dateInput = document.getElementById('booking-date');
    const transportCheckbox = document.getElementById('booking-transport');
    const floatBtn = document.getElementById('whatsapp-float');
    const dateHint = document.getElementById('booking-date-hint');
    const roomOptions = modal?.querySelectorAll('.room-option__input');
    const dateQuickBtns = modal?.querySelectorAll('.date-quick');

    if (!modal || !form) return;

    // Pre-seleccionar habitación si viene de botón de tarjeta
    let preselectedRoom = null;

    // Formatea fecha a DD/MM/AAAA
    function formatDateForInput(date) {
        const d = String(date.getDate()).padStart(2, '0');
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const y = date.getFullYear();
        return `${d}/${m}/${y}`;
    }

    // Parsea DD/MM/AAAA a Date object
    function parseDateInput(value) {
        const parts = value.split('/');
        if (parts.length !== 3) return null;
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const year = parseInt(parts[2], 10);
        if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
        const date = new Date(year, month - 1, day);
        if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
        return date;
    }

    // Valida si la fecha es completa y válida
    function validateDateInput(value) {
        if (!value || value.length < 10) return { valid: false, complete: false };
        const date = parseDateInput(value);
        return { valid: !!date, complete: true, date };
    }

    // Actualiza hint visual de fecha
    function updateDateHint(value) {
        const { valid, complete, date } = validateDateInput(value);
        if (!complete) {
            dateHint.textContent = '';
            dateHint.classList.remove('form-hint--warning');
            dateInput.classList.remove('form-input--incomplete');
            return;
        }
        if (!valid) {
            dateHint.textContent = 'Fecha inválida. Use DD/MM/AAAA';
            dateHint.classList.add('form-hint--warning');
            dateInput.classList.add('form-input--incomplete');
        } else {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (date < today) {
                dateHint.textContent = 'La fecha no puede ser anterior a hoy';
                dateHint.classList.add('form-hint--warning');
                dateInput.classList.add('form-input--incomplete');
            } else {
                dateHint.textContent = '';
                dateHint.classList.remove('form-hint--warning');
                dateInput.classList.remove('form-input--incomplete');
            }
        }
    }

    // Auto-formato máscara DD/MM/AAAA
    function applyDateMask(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 3) {
            value = value.slice(0, 2) + '/' + value.slice(2);
        }
        if (value.length >= 6) {
            value = value.slice(0, 5) + '/' + value.slice(5, 9);
        }
        e.target.value = value.slice(0, 10);
        updateDateHint(e.target.value);
    }

    // Rellena fecha rápida
    function fillQuickDate(type) {
        let date;
        const now = new Date();
        if (type === 'today') {
            date = new Date(now);
        } else if (type === 'tomorrow') {
            date = new Date(now);
            date.setDate(date.getDate() + 1);
        } else if (type === 'carnaval') {
            // Carnaval: primer fin de semana de enero (ajustar año si ya pasó)
            const year = now.getMonth() === 0 && now.getDate() > 6 ? now.getFullYear() + 1 : now.getFullYear();
            date = new Date(year, 0, 6); // 6 de enero (aprox)
        }
        if (date) {
            dateInput.value = formatDateForInput(date);
            updateDateHint(dateInput.value);
        }
    }

    function openModal(roomType = null) {
        // Reset radio buttons
        roomOptions.forEach(input => {
            input.checked = false;
        });
        // Pre-seleccionar si viene de tarjeta
        if (roomType && ROOM_DATA[roomType]) {
            const targetInput = modal.querySelector(`.room-option__input[value="${roomType}"]`);
            if (targetInput) targetInput.checked = true;
            preselectedRoom = roomType;
        } else {
            preselectedRoom = null;
        }
        dateInput.value = '';
        updateDateHint('');
        transportCheckbox.checked = false;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        // Enfocar primera opción de habitación
        const firstRoomInput = modal.querySelector('.room-option__input');
        setTimeout(() => firstRoomInput?.focus(), 100);
        modal._focusTrap = trapFocus(modal);
    }

    function closeModal() {
        modal.hidden = true;
        document.body.style.overflow = '';
        if (modal._focusTrap) modal._focusTrap();
        form.reset();
        updateDateHint('');
    }

    function handleSubmit(e) {
        e.preventDefault();
        const selectedRoom = modal.querySelector('.room-option__input:checked');
        const roomType = selectedRoom?.value;
        const arrivalDate = dateInput.value;

        if (!roomType || !arrivalDate) {
            if (!roomType) {
                const firstRoomInput = modal.querySelector('.room-option__input');
                firstRoomInput?.focus();
            } else if (!arrivalDate) {
                dateInput.focus();
            }
            return;
        }

        const { valid, date } = validateDateInput(arrivalDate);
        if (!valid || date < new Date(new Date().setHours(0,0,0,0))) {
            dateInput.focus();
            return;
        }

        const formData = {
            roomType,
            arrivalDate: formatDateForInput(date), // Normalizar a DD/MM/AAAA
            transport: transportCheckbox.checked
        };

        const habitacion = ROOM_DATA[roomType]?.name || "";
        const mensaje = generarMensajeReserva(habitacion, arrivalDate, formData.transport);
        abrirWhatsApp(mensaje);
        closeModal();
    }

    // Event listeners
    floatBtn?.addEventListener('click', () => openModal(preselectedRoom));
    closeBtn?.addEventListener('click', closeModal);
    cancelBtn?.addEventListener('click', closeModal);
    overlay?.addEventListener('click', closeModal);
    form.addEventListener('submit', handleSubmit);

    // Date input mask
    dateInput?.addEventListener('input', applyDateMask);
    dateInput?.addEventListener('blur', () => updateDateHint(dateInput.value));

    // Quick date buttons
    dateQuickBtns?.forEach(btn => {
        btn.addEventListener('click', () => fillQuickDate(btn.dataset.date));
    });

    // Room option click (label handles radio)
    modal?.querySelectorAll('.room-option').forEach(label => {
        label.addEventListener('click', (e) => {
            // Evitar doble trigger si se hace click en el input
            if (e.target.tagName !== 'INPUT') {
                const input = label.querySelector('.room-option__input');
                if (input) input.checked = true;
            }
        });
    });

    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    // Botones de habitaciones en tarjetas
    document.querySelectorAll('.room-card__cta').forEach(btn => {
        btn.addEventListener('click', () => {
            const roomType = btn.dataset.roomType;
            openModal(roomType);
        });
    });

    // Botones WhatsApp directos en hero, nav, etc.
    const whatsappTriggers = {
        '#hero-whatsapp': 'general',
        '#nav-whatsapp': 'general',
        '#mobile-whatsapp': 'general',
        '#season-whatsapp': 'carnaval',
        '#carnaval-whatsapp': 'carnaval',
        '#transport-whatsapp': 'transport',
        '#contact-whatsapp-main': 'general'
    };

    Object.entries(whatsappTriggers).forEach(([selector, messageKey]) => {
        const el = document.querySelector(selector);
        el?.addEventListener('click', (e) => {
            e.preventDefault();
            let mensaje;
            if (messageKey === 'carnaval') {
                mensaje = "Hola, quiero consultar disponibilidad y tarifas para el Carnaval en Hotel Rialto Suite.";
            } else {
                mensaje = generarMensajeConsulta();
            }
            abrirWhatsApp(mensaje);
        });
    });
}

// ==========================================================================
// CARGA DE IMÁGENES (estados visuales)
// ==========================================================================

function initImageLoading() {
    const images = document.querySelectorAll('img[loading="lazy"]');

    images.forEach(img => {
        // Si la imagen ya está en caché
        if (img.complete) {
            img.classList.add('loaded');
            return;
        }

        img.addEventListener('load', () => {
            img.classList.add('loaded');
        });

        img.addEventListener('error', () => {
            img.classList.add('loaded'); // Quita el skeleton aunque falle
            // Opcional: mostrar placeholder visual
            console.warn(`No se pudo cargar: ${img.src}`);
        });
    });
}

// ==========================================================================
// SCROLL SUAVE Y EFECTOS DE SCROLL
// ==========================================================================

function initSmoothScroll() {
    // Scroll suave para anclas internas
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const navHeight = document.querySelector('.main-nav')?.offsetHeight || 0;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // Actualizar URL sin recargar
                history.pushState(null, '', targetId);
            }
        });
    });
}

// Efecto de navegación al scroll (cambio de fondo)
function initNavScrollEffect() {
    const nav = document.querySelector('.main-nav');
    if (!nav) return;

    let lastScroll = 0;
    const threshold = 50;

    function handleScroll() {
        const currentScroll = window.scrollY;

        if (currentScroll > threshold) {
            nav.style.backgroundColor = 'rgba(246, 243, 236, 0.98)';
            nav.style.boxShadow = 'var(--shadow-sutil)';
        } else {
            nav.style.backgroundColor = 'rgba(246, 243, 236, 0.95)';
            nav.style.boxShadow = 'none';
        }

        lastScroll = currentScroll;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
}

// ==========================================================================
// INTERSECTION OBSERVER PARA ANIMACIONES DE ENTRADA
// ==========================================================================

function initScrollAnimations() {
    // Verificar prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const animatedElements = document.querySelectorAll(
        '.room-card, .service-card, .gallery__item, .hero__highlight, .contact-link'
    );

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Estado inicial para animación
    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = `opacity 600ms ease ${index * 50}ms, transform 600ms ease ${index * 50}ms`;
        observer.observe(el);
    });
}

// ==========================================================================
// INICIALIZACIÓN PRINCIPAL
// ==========================================================================

function init() {
    // Esperar a que el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
        return;
    }

    // Inicializar módulos
    initMobileNav();
    initGalleryLightbox();
    initBookingModal();
    initImageLoading();
    initSmoothScroll();
    initNavScrollEffect();
    initScrollAnimations();

    // Log de confirmación en desarrollo
    console.log('Hotel Rialto Suite — Landing page inicializada');
    console.log('WhatsApp number:', WHATSAPP_NUMBER);
}

// Iniciar
init();

// ==========================================================================
// EXPORTACIÓN PARA TESTING (opcional)
// ==========================================================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        WHATSAPP_NUMBER,
        ROOM_DATA,
        abrirWhatsApp,
        generarMensajeReserva,
        generarMensajeConsulta
    };
}
try {
    document.addEventListener('DOMContentLoaded', () => {
        injectHolidayStyles();
        checkHolidays();
        initMadnessTimer();
        initRotateButton();
    });
} catch (e) {
    console.error("Holiday script error:", e);
}

function injectHolidayStyles() {
    if (document.getElementById('holiday-styles')) return;

    const style = document.createElement('style');
    style.id = 'holiday-styles';
    style.textContent = `
        #holiday-container {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 9990;
            overflow: hidden;
            opacity: 1;
            transition: opacity 1.5s ease-out;
        }

        .holiday-particle {
            position: absolute;
            top: -20px;
            pointer-events: none;
            will-change: transform, opacity;
        }

        .holiday-particle.confetti {
            border-radius: 2px;
            animation: holidayConfettiFall linear forwards;
        }

        .holiday-particle.snow {
            color: #ffffff;
            text-shadow: 0 0 4px rgba(255, 255, 255, 0.6);
            animation: holidaySnowFall linear infinite;
        }

        body.light-theme .holiday-particle.snow {
            color: #94a3b8;
            text-shadow: 0 0 4px rgba(148, 163, 184, 0.4);
        }

        @keyframes holidayConfettiFall {
            0% {
                transform: translate3d(0, -10px, 0) rotate(0deg);
                opacity: 1;
            }
            85% {
                opacity: 1;
            }
            100% {
                transform: translate3d(var(--drift, 40px), 105vh, 0) rotate(var(--spin, 540deg));
                opacity: 0;
            }
        }

        @keyframes holidaySnowFall {
            0% {
                transform: translate3d(0, -10px, 0);
                opacity: 0;
            }
            10% {
                opacity: 0.9;
            }
            90% {
                opacity: 0.9;
            }
            100% {
                transform: translate3d(var(--drift, 30px), 105vh, 0);
                opacity: 0;
            }
        }

        .holiday-toast {
            position: fixed;
            bottom: 24px;
            right: 24px;
            background: var(--bg-card, #1e293b);
            color: var(--text-main, #f8fafc);
            padding: 14px 18px;
            border-radius: 14px;
            z-index: 10001;
            border: 1px solid var(--accent, #6366f1);
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
            display: flex;
            align-items: center;
            gap: 14px;
            max-width: calc(100vw - 32px);
            animation: holidayToastIn 0.4s cubic-bezier(0.22, 1, 0.36, 1);
            transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .holiday-toast.hiding {
            opacity: 0;
            transform: translateY(12px);
        }

        .holiday-toast-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            border-radius: 10px;
            background: rgba(99, 102, 241, 0.15);
            color: var(--accent, #6366f1);
            font-size: 1.5rem;
            flex-shrink: 0;
        }

        .holiday-toast-body {
            display: flex;
            flex-direction: column;
            gap: 2px;
        }

        .holiday-toast-title {
            font-weight: 700;
            font-size: 0.95rem;
            line-height: 1.2;
        }

        .holiday-toast-msg {
            font-size: 0.85rem;
            color: var(--text-muted, #94a3b8);
            line-height: 1.3;
        }

        .holiday-toast-close {
            background: transparent;
            border: none;
            color: var(--text-muted, #94a3b8);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.3rem;
            padding: 4px;
            border-radius: 8px;
            transition: color 0.2s ease, background 0.2s ease;
        }

        .holiday-toast-close:hover {
            color: var(--text-main, #f8fafc);
            background: rgba(255, 255, 255, 0.08);
        }

        body.light-theme .holiday-toast-close:hover {
            background: rgba(0, 0, 0, 0.06);
        }

        @keyframes holidayToastIn {
            from {
                opacity: 0;
                transform: translateY(20px) scale(0.96);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @media (max-width: 600px) {
            .holiday-toast {
                left: 16px;
                right: 16px;
                bottom: 16px;
            }
        }
    `;
    document.head.appendChild(style);
}

function checkHolidays() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    const isNewYear = (month === 12 && day >= 27) || (month === 1 && day <= 3);
    const isBirthday = (month === 12 && day === 2);

    if (isBirthday) {
        activateBirthdayMode(today.getFullYear() - 2006);
    } else if (isNewYear) {
        activateNewYearMode();
    }
}

function activateBirthdayMode(age) {
    createParticles('confetti', true);
    showToast('bx-cake', 'С Днём Рождения!', `Мне сегодня исполнилось ${age}!`);
}

function activateNewYearMode() {
    createParticles('snow', true);
    showToast('bx-gift', 'С Новым Годом!', 'Новогодний режим активен.');
}

function createParticles(type, autoRemove = true) {
    const oldContainer = document.getElementById('holiday-container');
    if (oldContainer) oldContainer.remove();

    const container = document.createElement('div');
    container.id = 'holiday-container';
    document.body.appendChild(container);

    const isMobile = window.innerWidth < 768;
    const count = type === 'snow' ? (isMobile ? 20 : 35) : (isMobile ? 35 : 60);
    const snowSymbols = ['❄', '❅', '❆'];
    const confettiColors = ['#6366f1', '#ec4899', '#facc15', '#22c55e', '#3b82f6', '#f97316'];

    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = `holiday-particle ${type}`;

        p.style.left = Math.random() * 100 + '%';
        p.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');

        if (type === 'snow') {
            p.textContent = snowSymbols[Math.floor(Math.random() * snowSymbols.length)];
            p.style.fontSize = (Math.random() * 0.7 + 0.6) + 'rem';
            p.style.animationDuration = (Math.random() * 6 + 6) + 's';
            p.style.animationDelay = (Math.random() * 5) + 's';
        } else {
            const width = Math.random() * 6 + 6;
            const height = Math.random() * 8 + 6;
            p.style.width = width + 'px';
            p.style.height = height + 'px';
            p.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
            p.style.setProperty('--spin', (Math.random() * 720 - 360) + 'deg');
            p.style.animationDuration = (Math.random() * 3 + 3.5) + 's';
            p.style.animationDelay = (Math.random() * 3) + 's';
        }

        container.appendChild(p);
    }

    if (autoRemove) {
        setTimeout(() => {
            container.style.opacity = '0';
            setTimeout(() => container.remove(), 1500);
        }, 12000);
    }
}

function showToast(iconClass, title, msg) {
    const oldToast = document.querySelector('.holiday-toast');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.className = 'holiday-toast';
    toast.innerHTML = `
        <div class="holiday-toast-icon">
            <i class="bx ${iconClass}"></i>
        </div>
        <div class="holiday-toast-body">
            <span class="holiday-toast-title">${title}</span>
            <span class="holiday-toast-msg">${msg}</span>
        </div>
        <button class="holiday-toast-close" aria-label="Закрыть">
            <i class="bx bx-x"></i>
        </button>
    `;

    const closeToast = () => {
        if (!toast.isConnected) return;
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 400);
    };

    toast.querySelector('.holiday-toast-close').addEventListener('click', closeToast);
    document.body.appendChild(toast);

    setTimeout(closeToast, 10000);
}

function initMadnessTimer() {
    if (window.location.pathname.includes('madness.html')) return;
    setTimeout(() => {
        if (Math.random() < 0.1) {
            document.body.style.filter = 'invert(1) contrast(2)';
            setTimeout(() => { window.location.href = 'madness.html'; }, 2000);
        }
    }, 300000);
}

function initRotateButton() {
    const rotateBtn = document.getElementById('rotateBtn');
    if (rotateBtn) {
        rotateBtn.addEventListener('click', () => {
            document.body.classList.toggle('flipped');
        });
    }
}
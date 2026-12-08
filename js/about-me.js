document.addEventListener('DOMContentLoaded', () => {
    const birthDate = new Date(2006, 11, 2);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    const ageMain = document.getElementById('infoAge');
    const ageCard = document.getElementById('infoAgeCard');
    if (ageMain) ageMain.textContent = `${age} лет`;
    if (ageCard) ageCard.textContent = `${age} лет`;

    if (typeof steamData !== 'undefined') {
        const avatarEl = document.getElementById('aboutAvatar');
        if (avatarEl && steamData.profile && steamData.profile.avatar) {
            avatarEl.src = steamData.profile.avatar;
        }

        const statusEl = document.getElementById('miniSteamStatus');
        if (statusEl && steamData.profile) {
            statusEl.textContent = steamData.profile.status;
            if (steamData.profile.statusColor) {
                statusEl.style.color = steamData.profile.statusColor;
                statusEl.style.backgroundColor = steamData.profile.statusColor + '25';
            }
        }

        const totalGamesEl = document.getElementById('miniTotalGames');
        if (totalGamesEl && steamData.stats) {
            totalGamesEl.textContent = steamData.stats.total_games;
        }
    }
});

let currentGallery = [];
let currentIndex = 0;
let currentGalleryType = 'steam';

function openLightbox(element, type) {
    currentGalleryType = type;

    const container = element.closest(
        '.twitch-scroll-container, .steam-vertical-scroll, .discord-scroll-container'
    );
    if (!container) return;

    const links = Array.from(container.querySelectorAll('.gallery-link'));
    currentGallery = links.map(link => {
        const img = link.querySelector('img');
        return {
            src: img ? img.getAttribute('src') : '',
            alt: img ? img.getAttribute('alt') : ''
        };
    });

    currentIndex = links.indexOf(element);
    if (currentIndex === -1) currentIndex = 0;

    updateLightbox();
    document.getElementById('lightbox').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function updateLightbox() {
    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');

    if (currentGallery.length > 0 && currentGallery[currentIndex]) {
        const item = currentGallery[currentIndex];
        img.src = item.src;
        img.alt = item.alt;

        if (currentGalleryType === 'steam') {
            caption.textContent = `Steam ${item.alt}`;
        } else if (currentGalleryType === 'twitch') {
            caption.textContent = `Twitch ${item.alt}`;
        } else if (currentGalleryType.startsWith('discord')) {
            const year = currentGalleryType.replace('discord', '');
            caption.textContent = `Discord ${year} (${currentIndex + 1} из ${currentGallery.length})`;
        } else {
            caption.textContent = item.alt || '';
        }
    }
}

function changeImage(step) {
    if (!currentGallery.length) return;
    currentIndex = (currentIndex + step + currentGallery.length) % currentGallery.length;
    updateLightbox();
}

function closeLightbox() {
    document.getElementById('lightbox').style.display = 'none';
    document.body.style.overflow = '';
}

document.addEventListener('keydown', (event) => {
    const lightbox = document.getElementById('lightbox');
    if (lightbox && lightbox.style.display === 'flex') {
        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowRight') changeImage(1);
        if (event.key === 'ArrowLeft') changeImage(-1);
    }
});

(() => {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            changeImage(diff > 0 ? 1 : -1);
        }
    }, { passive: true });
})();

function switchDiscordYear(year, btn) {
    const panel = btn.closest('.glass-panel');
    if (!panel) return;

    panel.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    panel.querySelectorAll('.discord-scroll-container').forEach(el => {
        el.classList.remove('active');
    });

    const activeContainer = document.getElementById(`discord-${year}`);
    if (activeContainer) {
        activeContainer.classList.add('active');
    }
}

const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let currentInput = [];

document.addEventListener('keydown', (e) => {
    currentInput.push(e.key);
    currentInput = currentInput.slice(-konamiCode.length);

    if (currentInput.join('') === konamiCode.join('')) {
        activateGlitchMode();
    }
});

function activateGlitchMode() {
    document.body.style.filter = 'invert(1) hue-rotate(180deg)';
    document.body.style.transition = 'all 0.5s ease';
    alert('СЕКРЕТНЫЙ РЕЖИМ: Активирован визуальный глитч!');

    setTimeout(() => {
        document.body.style.filter = 'none';
    }, 5000);
}

const avatar = document.getElementById('aboutAvatar');
let clickCount = 0;

if (avatar) {
    avatar.style.cursor = 'pointer';
    avatar.addEventListener('click', () => {
        clickCount++;

        avatar.style.transform = 'scale(1.1) rotate(5deg)';
        setTimeout(() => avatar.style.transform = 'scale(1)', 100);

        if (clickCount === 10) {
            avatar.src = 'https://kiwwij.github.io/kiwwij-anime-tier-list/img/about%20me/secret_avatar.png';
            avatar.style.border = '3px solid red';
            avatar.style.boxShadow = '0 0 20px rgba(255, 0, 0, 0.5)';
            console.log('Пасхалка: Йошимура активирован!');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof socialData === 'undefined') {
        console.warn('socialData не найден');
        return;
    }

    const ytBox = document.getElementById('yt-video-container');

    if (ytBox && socialData.youtube && socialData.youtube.lastVideoId) {
        const videoId = socialData.youtube.lastVideoId;
        const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

        ytBox.innerHTML = `
            <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank" class="yt-preview-link">
                <img src="${thumbnailUrl}" alt="YouTube видео" class="yt-preview-img">
                <div class="yt-play-icon"><i class='bx bx-play'></i></div>
            </a>
        `;
    } else if (ytBox) {
        ytBox.innerHTML = `<p style="color:#94a3b8">Видео не найдено</p>`;
    }

    const tgBox = document.getElementById('tg-post-container');

    if (tgBox && socialData.telegram && socialData.telegram.lastPostId) {
        tgBox.innerHTML = '';

        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://telegram.org/js/telegram-widget.js?22';
        script.setAttribute(
            'data-telegram-post',
            `${socialData.telegram.channelName}/${socialData.telegram.lastPostId}`
        );
        script.setAttribute('data-width', '100%');
        script.setAttribute('data-dark', '1');

        tgBox.appendChild(script);
    } else if (tgBox) {
        tgBox.innerHTML = `<p style="color:#94a3b8">Пост не найден</p>`;
    }
});

function maybeSpawnZoro() {
    if (Math.random() > 0.05) return;
    if (document.querySelector('.zoro-lost')) return;

    console.log('⚔️ Zoro is lost again...');

    const zoro = document.createElement('img');
    zoro.src = (window.location.pathname.includes('/pages/') || window.location.pathname.includes('/extra/'))
        ? '../img/roronoa_zoro.png'
        : 'img/roronoa_zoro.png';
    zoro.className = 'zoro-lost';
    document.body.appendChild(zoro);

    setTimeout(() => {
        zoro.classList.add('zoro-walk');
    }, 50);

    setTimeout(() => {
        zoro.remove();
    }, 12000);
}

setTimeout(maybeSpawnZoro, 1000);

document.addEventListener('DOMContentLoaded', () => {
    const currentYear = String(new Date().getFullYear());
    const buttons = Array.from(document.querySelectorAll('.year-tabs .tab-btn'));
    const targetBtn =
        buttons.find(btn => btn.textContent.trim() === currentYear) || buttons[0];

    if (targetBtn) {
        switchDiscordYear(targetBtn.textContent.trim(), targetBtn);
    }
});
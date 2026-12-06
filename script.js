
(() => {
    const D = window.WRAPPED_DATA;
    const $ = s => document.querySelector(s);
    const slides = [...document.querySelectorAll('.slide')];

    let current = 0;
    let awardIndex = 0;
    let audioCtx = null;
    let musicOn = false;
    let musicTimer = null;
    let step = 0;

    const fmt = n => Number(n).toLocaleString('en-NG');
    const hourLabel = h => `${h % 12 || 12} ${h >= 12 ? 'PM' : 'AM'}`;

    const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));

    const progress = $('#progress');

    slides.forEach(() => {
        const part = document.createElement('span');
        part.innerHTML = '<i></i>';
        progress.appendChild(part);
    });

    function updateProgress() {
        [...progress.children].forEach((p, i) => {
            p.firstElementChild.style.width =
                i < current ? '100%' : i === current ? '100%' : '0%';
        });

        $('#counter').textContent =
            `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

        $('#back').style.visibility = current === 0 ? 'hidden' : 'visible';
        $('#next').style.visibility = current === slides.length - 1 ? 'hidden' : 'visible';
    }

    function go(n) {
        current = Math.max(0, Math.min(slides.length - 1, n));

        slides.forEach((s, i) => {
            s.classList.toggle('active', i === current);
        });

        updateProgress();

        if (current === 1 && !musicOn) {}
    }

    function next() {
        if (current < slides.length - 1) go(current + 1);
    }

    function back() {
        if (current > 0) go(current - 1);
    }

    $('#start').addEventListener('click', () => {
        go(1);
        startMusic();
    });

    $('#next').addEventListener('click', next);
    $('#back').addEventListener('click', back);
    $('#restart').addEventListener('click', () => go(0));

    // Slideshow touch navigation
    let touchX = 0;
    let touchY = 0;

    document.addEventListener('touchstart', e => {
        touchX = e.changedTouches[0].clientX;
        touchY = e.changedTouches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', e => {
        if ($('#personal-wrapped-modal')?.classList.contains('open')) return;

        const dx = e.changedTouches[0].clientX - touchX;
        const dy = e.changedTouches[0].clientY - touchY;

        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy)) {
            dx < 0 ? next() : back();
        }
    }, { passive: true });

    // Keyboard navigation
    document.addEventListener('keydown', e => {
        if ($('#personal-wrapped-modal')?.classList.contains('open')) {
            if (e.key === 'Escape') closePersonalWrapped();
            return;
        }

        if (e.key === 'ArrowRight' || e.key === ' ') {
            if (!['INPUT'].includes(document.activeElement.tagName)) {
                e.preventDefault();
                next();
            }
        }

        if (e.key === 'ArrowLeft') back();
    });

    // Main group statistics
    $('#peak-hour').textContent = hourLabel(D.peakHour.hour);

    $('#busy-date').textContent =
        new Date(D.busiestDay.date + 'T12:00:00')
            .toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short'
            }).toUpperCase();

    $('#busy-count').textContent = fmt(D.busiestDay.messages);

    const tm = D.months.find(x => x.key === D.topMonth) ||
        D.months.reduce((a, b) => a.messages > b.messages ? a : b);

    $('#top-month').textContent =
        new Date(tm.key + '-01T12:00:00')
            .toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric'
            }).toUpperCase();

    // Monthly activity bars
    $('#month-bars').innerHTML = D.months.map((m, i) => `
        <div class="bar"
            title="${escapeHtml(m.label)}: ${fmt(m.messages)} messages"
            style="height:${Math.max(5, m.messages / Math.max(...D.months.map(x => x.messages)) * 100)}%;animation-delay:${i * .035}s">
        </div>
    `).join('');

    // Leaderboard
    $('#leaderboard').innerHTML = D.topSenders.slice(0, 5).map((p, i) => `
        <div class="leader-row">
            <span class="rank">${String(i + 1).padStart(2, '0')}</span>
            <strong>${escapeHtml(p.name)}</strong>
            <small>${fmt(p.messages)}</small>
        </div>
    `).join('');

    // Emoji winner
    const emojiWinner = [...D.topSenders]
        .sort((a, b) => b.emojiCount - a.emojiCount)[0];

    $('#emoji-winner').innerHTML = `
        <small>THE MOST EXPRESSIVE TEXTER</small>
        <strong>${escapeHtml(emojiWinner.name)}</strong>
        <b>${fmt(emojiWinner.emojiCount)} EMOJI CHARACTERS</b>
    `;

    $('#emoji-cloud').innerHTML = D.topEmojis.slice(0, 7).map(e => `
        <span>${escapeHtml(e.emoji)} <small>${fmt(e.count)}</small></span>
    `).join('');

    // Awards
    function showAward() {
        const a = D.awards[awardIndex];

        $('#award-card').innerHTML = `
            <small>${escapeHtml(a.title)}</small>
            <strong>${escapeHtml(a.winner)}</strong>
            <p>${escapeHtml(a.detail)}</p>
            <span class="award-metric">${escapeHtml(a.metric)}</span>
        `;

        $('#award-index').textContent =
            `${String(awardIndex + 1).padStart(2, '0')} OF ${String(D.awards.length).padStart(2, '0')}`;
    }

    $('#prev-award').addEventListener('click', () => {
        awardIndex = (awardIndex - 1 + D.awards.length) % D.awards.length;
        showAward();
    });

    $('#next-award').addEventListener('click', () => {
        awardIndex = (awardIndex + 1) % D.awards.length;
        showAward();
    });

    showAward();

    // Personality awards
    const personality = [
        D.awards[2],
        D.awards[3],
        D.awards[4],
        D.awards[6]
    ];

    $('#personality-list').innerHTML = personality.map(a => `
        <div class="personality-row">
            <span>${escapeHtml(a.title)}</span>
            <strong>${escapeHtml(a.winner)}</strong>
        </div>
    `).join('');

    // --------------------------------------------------
    // PERSONAL WRAPPED
    // --------------------------------------------------

    const input = $('#member-search');
    const suggestions = $('#suggestions');
    const result = $('#personal-result');

    const LOGO_URL =
        'https://raw.githubusercontent.com/nathanaelobaloluwa/EBC-MEDIA-TWAM-WRAPPED-2026/main/ebc-media-logo.jpg';

    // Personal card colour themes
    const themes = {
        midnight: {
            name: 'Midnight Lime',
            background: '#171923',
            secondary: '#222735',
            accent: '#d5ff35',
            text: '#ffffff',
            muted: '#c4c2cc',
            border: '#ffffff30'
        },
        blue: {
            name: 'Electric Blue',
            background: '#101a46',
            secondary: '#1b2b63',
            accent: '#4d83ff',
            text: '#ffffff',
            muted: '#c4d1f4',
            border: '#ffffff35'
        },
        pink: {
            name: 'Pink Energy',
            background: '#32152f',
            secondary: '#512044',
            accent: '#ff43ad',
            text: '#ffffff',
            muted: '#f2c9e2',
            border: '#ffffff35'
        },
        orange: {
            name: 'Sunset Orange',
            background: '#3a1e0c',
            secondary: '#5a3016',
            accent: '#ff9b38',
            text: '#ffffff',
            muted: '#f4d5b8',
            border: '#ffffff35'
        },
        purple: {
            name: 'Purple Dream',
            background: '#20163b',
            secondary: '#35245c',
            accent: '#c9aeff',
            text: '#ffffff',
            muted: '#e0d5ff',
            border: '#ffffff35'
        }
    };

    let selectedTheme = 'midnight';
    let currentMember = null;

    // Add Personal Wrapped styling
    const personalStyles = document.createElement('style');

    personalStyles.textContent = `
        #personal-wrapped-modal {
            position: fixed;
            inset: 0;
            z-index: 1000;
            display: none;
            overflow-y: auto;
            overscroll-behavior: contain;
            background: #09090d;
            padding: max(20px, env(safe-area-inset-top)) 16px
                     max(24px, env(safe-area-inset-bottom));
            color: #fff;
        }

        #personal-wrapped-modal.open {
            display: block;
        }

        .personal-modal-inner {
            width: 100%;
            max-width: 720px;
            min-height: 100%;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .personal-modal-top {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
        }

        .personal-modal-top strong {
            font-size: 14px;
            color: var(--lime, #d5ff35);
        }

        .personal-modal-close {
            border: 1px solid #ffffff40;
            border-radius: 999px;
            background: #ffffff15;
            color: white;
            padding: 11px 18px;
            font: 600 13px "Fredoka", sans-serif;
            cursor: pointer;
        }

        .personal-theme-picker {
            width: 100%;
            margin: 0 auto 20px;
            padding: 16px;
            border: 1px solid #ffffff20;
            border-radius: 18px;
            background: #ffffff08;
        }

        .personal-theme-heading {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            margin-bottom: 13px;
            font-size: 13px;
            font-weight: 600;
        }

        .personal-theme-heading span:last-child {
            color: #aaa;
            font-size: 11px;
            font-weight: 400;
        }

        .personal-theme-options {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
        }

        .personal-theme-button {
            display: flex;
            align-items: center;
            gap: 7px;
            padding: 8px 11px;
            border: 1px solid #ffffff30;
            border-radius: 999px;
            color: #fff;
            background: #ffffff0d;
            font: 500 12px "Fredoka", sans-serif;
            cursor: pointer;
            transition: .2s ease;
        }

        .personal-theme-button.active {
            border-color: #fff;
            background: #ffffff20;
            box-shadow: 0 0 0 1px #ffffff50;
        }

        .personal-theme-dot {
            width: 13px;
            height: 13px;
            border-radius: 50%;
            display: inline-block;
            flex-shrink: 0;
        }

        #personal-modal-content {
            width: 100%;
        }

        #personal-modal-content .personal-card {
            width: 100%;
            max-width: 620px;
            margin: 0 auto;
            padding: clamp(18px, 4vw, 32px);
            background: var(--card-bg, #171923);
            border: 1px solid var(--card-border, #ffffff30);
            border-radius: 26px;
            text-align: center;
            color: var(--card-text, #fff);
            transition: background .25s ease, border-color .25s ease;
            overflow: hidden;
        }

        #personal-modal-content .personal-card .personal-logo {
            width: 100px;
            height: 100px;
            margin: 0 auto 20px;
            padding: 9px;
            display: flex;
            justify-content: center;
            align-items: center;
            background: #fff;
            border-radius: 20px;
            overflow: hidden;
        }

        #personal-modal-content .personal-card .personal-logo img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }

        #personal-modal-content .personal-card .kicker {
            display: block;
            color: var(--card-accent, #d5ff35);
            margin-bottom: 12px;
            font-size: 12px;
            letter-spacing: 1.5px;
        }

        #personal-modal-content .personal-card .name {
            font-size: clamp(25px, 6vw, 38px);
            line-height: 1.2;
            overflow-wrap: anywhere;
            margin-bottom: 15px;
        }

        #personal-modal-content .personal-card .personal-count {
            font-size: clamp(48px, 12vw, 76px);
            line-height: 1.1;
            color: var(--card-accent, #d5ff35);
            overflow-wrap: anywhere;
        }

        #personal-modal-content .personal-card .message-label {
            color: var(--card-muted, #c4c2cc);
            font-size: 12px;
            letter-spacing: 1px;
        }

        #personal-modal-content .personal-card .facts {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            margin: 22px 0;
        }

        #personal-modal-content .personal-card .fact {
            min-width: 0;
            min-height: 90px;
            padding: 15px 10px;
            overflow-wrap: anywhere;
            border: 1px solid var(--card-border, #ffffff30);
            border-radius: 15px;
            background: var(--card-secondary, #222735);
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 8px;
        }

        #personal-modal-content .personal-card .fact small {
            font-size: 11px;
            line-height: 1.4;
            color: var(--card-muted, #c4c2cc);
            overflow-wrap: anywhere;
        }

        #personal-modal-content .personal-card .fact strong {
            font-size: clamp(16px, 4vw, 22px);
            line-height: 1.35;
            overflow-wrap: anywhere;
        }

        #personal-modal-content .personal-card .personal-award {
            margin-top: 15px;
            padding: 18px 8px 5px;
            color: var(--card-muted, #c4c2cc);
            overflow-wrap: anywhere;
        }

        #personal-modal-content .personal-card .personal-award strong {
            display: inline-block;
            margin-bottom: 8px;
            color: var(--card-accent, #d5ff35);
            font-size: 20px;
        }

        #personal-modal-content .personal-actions {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            margin-top: 22px;
            gap: 10px;
        }

        #personal-modal-content .personal-actions button {
            min-height: 46px;
            padding: 13px 19px;
            border: 1px solid var(--card-accent, #d5ff35);
            border-radius: 999px;
            color: var(--card-text, #fff);
            background: var(--card-secondary, #222735);
            font: 600 12px "Fredoka", sans-serif;
            cursor: pointer;
        }

        #personal-modal-content .personal-actions button:disabled {
            opacity: .6;
            cursor: wait;
        }

        @media(max-width: 380px) {
            #personal-wrapped-modal {
                padding-left: 10px;
                padding-right: 10px;
            }

            #personal-modal-content .personal-card {
                padding: 16px 12px;
            }

            #personal-modal-content .personal-card .facts {
                gap: 8px;
            }

            #personal-modal-content .personal-card .fact {
                padding: 12px 7px;
            }

            .personal-theme-picker {
                padding: 12px;
            }
        }
    `;

    document.head.appendChild(personalStyles);

    // Create the full-screen Personal Wrapped window
    const personalModal = document.createElement('div');
    personalModal.id = 'personal-wrapped-modal';

    personalModal.innerHTML = `
        <div class="personal-modal-inner">

            <div class="personal-modal-top">
                <strong>YOUR PERSONAL WRAPPED 2026</strong>

                <button type="button"
                    class="personal-modal-close"
                    id="close-personal-modal">
                    ✕ CLOSE
                </button>
            </div>

            <div class="personal-theme-picker">
                <div class="personal-theme-heading">
                    <span>MAKE IT YOUR STYLE</span>
                    <span>Choose your card colour</span>
                </div>

                <div class="personal-theme-options">
                    ${Object.entries(themes).map(([key, theme]) => `
                        <button
                            type="button"
                            class="personal-theme-button ${key === selectedTheme ? 'active' : ''}"
                            data-theme="${key}">
                            <span class="personal-theme-dot"
                                style="background:${theme.accent}">
                            </span>
                            ${theme.name}
                        </button>
                    `).join('')}
                </div>
            </div>

            <div id="personal-modal-content"></div>

        </div>
    `;

    document.body.appendChild(personalModal);

    function closePersonalWrapped() {
        personalModal.classList.remove('open');
        document.body.style.overflow = '';
    }

    $('#close-personal-modal').addEventListener(
        'click',
        closePersonalWrapped
    );

    personalModal.addEventListener('click', e => {
        if (e.target === personalModal) {
            closePersonalWrapped();
        }
    });

    // Change the selected theme and update the live card
    function applyPersonalTheme(themeKey) {
        if (!themes[themeKey]) return;

        selectedTheme = themeKey;

        personalModal.querySelectorAll('.personal-theme-button')
            .forEach(button => {
                button.classList.toggle(
                    'active',
                    button.dataset.theme === themeKey
                );
            });

        const card = $('#personal-card');

        if (!card) return;

        const theme = themes[themeKey];

        card.style.setProperty('--card-bg', theme.background);
        card.style.setProperty('--card-secondary', theme.secondary);
        card.style.setProperty('--card-accent', theme.accent);
        card.style.setProperty('--card-text', theme.text);
        card.style.setProperty('--card-muted', theme.muted);
        card.style.setProperty('--card-border', theme.border);
    }

    personalModal.querySelectorAll('.personal-theme-button')
        .forEach(button => {
            button.addEventListener('click', () => {
                applyPersonalTheme(button.dataset.theme);
            });
        });

    // Search suggestions
    function renderSuggestions() {
        const q = input.value.trim().toLowerCase();

        const found = D.topSenders
            .filter(p => !q || p.name.toLowerCase().includes(q))
            .slice(0, 5);

        suggestions.innerHTML = found.map(p => `
            <button type="button" data-person="${escapeHtml(p.name)}">
                ${escapeHtml(p.name)}
            </button>
        `).join('');

        suggestions.querySelectorAll('button').forEach(b => {
            b.addEventListener('click', () => {
                input.value = b.dataset.person;
                findMember();
            });
        });
    }

    // Determine personal award
    function awardFor(p) {
        if (p.name === D.topSenders[0].name) return 'Group Chat MVP';
        if (p.name === emojiWinner.name) return 'Emoji Royalty';
        if (p.name === D.awards[3].winner) return 'Sweet Talk Department';
        if (p.name === D.awards[4].winner) return 'Voice Note Minister';
        if (p.name === D.awards[2].winner) return 'The Ghost Award';
        if (p.name === D.awards[6].winner) return 'After Hours Operator';

        // Deboye's special award
        const comebackAward = D.awards.find(
            a => a.title === 'The Comeback Kid'
        );

        if (comebackAward && p.name === comebackAward.winner) {
            return 'The Comeback Kid';
        }

        return 'Certified EBC contributor';
    }

    // Find and display a member's complete Wrapped
    function findMember() {
        const q = input.value.trim().toLowerCase();

        if (!q) {
            result.innerHTML =
                '<p>Type your WhatsApp display name to see your stats.</p>';
            return;
        }

        const exact = D.topSenders.find(
            p => p.name.toLowerCase() === q
        );

        const matches = exact
            ? [exact]
            : D.topSenders.filter(
                p => p.name.toLowerCase().includes(q)
            );

        if (matches.length !== 1) {
            if (matches.length > 1) {
                result.innerHTML =
                    '<p>More than one name matched. Choose the exact WhatsApp name above.</p>';

                suggestions.innerHTML = matches.map(p => `
                    <button type="button" data-person="${escapeHtml(p.name)}">
                        ${escapeHtml(p.name)}
                    </button>
                `).join('');

                suggestions.querySelectorAll('button').forEach(b => {
                    b.addEventListener('click', () => {
                        input.value = b.dataset.person;
                        findMember();
                    });
                });
            } else {
                result.innerHTML =
                    '<p>No match found. Try the name exactly as it appears in WhatsApp.</p>';
            }

            return;
        }

        const p = matches[0];
        currentMember = p;

        const rank = D.topSenders.findIndex(
            x => x.name === p.name
        ) + 1;

        const pct = (p.messages / D.messageCount * 100).toFixed(1);
        const personalAward = awardFor(p);

        const activeDay = p.mostActiveDay.date
            ? new Date(p.mostActiveDay.date + 'T12:00:00')
                .toLocaleDateString('en-US', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short'
                })
            : 'N/A';

        const activeHour = hourLabel(p.mostActiveHour.hour);

        // Complete personal statistics card
        const cardHTML = `
            <div class="personal-card" id="personal-card">

                <div class="personal-logo">
                    <img
                        src="${LOGO_URL}"
                        alt="EBC Media Team logo"
                        crossorigin="anonymous">
                </div>

                <small class="kicker">
                    YOUR EBC MEDIA WRAPPED 2026
                </small>

                <div class="name">
                    ${escapeHtml(p.name)}
                </div>

                <div class="personal-count">
                    ${fmt(p.messages)}
                </div>

                <small class="message-label">MESSAGES SENT</small>

                <div class="facts">

                    <div class="fact">
                        <small>GROUP RANK</small>
                        <strong>#${rank} of ${fmt(D.memberCount)}</strong>
                    </div>

                    <div class="fact">
                        <small>SHARE OF CHAT</small>
                        <strong>${pct}%</strong>
                    </div>

                    <div class="fact">
                        <small>EMOJIS USED</small>
                        <strong>${fmt(p.emojiCount)}</strong>
                    </div>

                    <div class="fact">
                        <small>VOICE NOTES</small>
                        <strong>${fmt(p.voiceNotes)}</strong>
                    </div>

                    <div class="fact">
                        <small>MOST ACTIVE DAY</small>
                        <strong>${escapeHtml(activeDay)}</strong>
                    </div>

                    <div class="fact">
                        <small>TOP CHAT HOUR</small>
                        <strong>${escapeHtml(activeHour)}</strong>
                    </div>

                </div>

                <div class="personal-award">
                    <strong>${escapeHtml(personalAward)}</strong>
                    <br>
                    ${p.messages === 1
                        ? 'A rare appearance in the chat archive.'
                        : `You contributed ${fmt(p.messages)} messages to the group story.`}
                </div>

                <div class="personal-actions">

                    <button id="save-card" type="button">
                        ↓ DOWNLOAD PNG
                    </button>

                    <button id="share-card" type="button">
                        ↗ SHARE WRAPPED
                    </button>

                    <button id="copy-card" type="button">
                        COPY MY STATS
                    </button>

                </div>

            </div>
        `;

        // Update the original search slide
        result.innerHTML = `
            <p>Your Personal Wrapped is ready. Your full results are open now.</p>
        `;

        // Open full-screen view
        $('#personal-modal-content').innerHTML = cardHTML;

        applyPersonalTheme(selectedTheme);

        personalModal.classList.add('open');
        document.body.style.overflow = 'hidden';
        personalModal.scrollTop = 0;

        // Download PNG button
        $('#save-card').addEventListener('click', async () => {
            const button = $('#save-card');

            try {
                button.disabled = true;
                button.textContent = 'GENERATING PNG...';

                const blob = await createPersonalCard(
                    p,
                    rank,
                    pct,
                    personalAward,
                    selectedTheme
                );

                downloadCard(blob);

                button.textContent = '✓ PNG DOWNLOADED';

            } catch (error) {
                console.error(error);

                alert('Unable to generate your PNG. Please try again.');

                button.textContent = '↓ DOWNLOAD PNG';

            } finally {
                button.disabled = false;
            }
        });

        // Share PNG button
        $('#share-card').addEventListener('click', async () => {
            const button = $('#share-card');

            try {
                button.disabled = true;
                button.textContent = 'PREPARING SHARE...';

                const blob = await createPersonalCard(
                    p,
                    rank,
                    pct,
                    personalAward,
                    selectedTheme
                );

                const file = new File(
                    [blob],
                    'my-ebc-media-wrapped-2026.png',
                    { type: 'image/png' }
                );

                const shareText =
                    `My EBC Media Team Wrapped 2026!\n` +
                    `${p.name}\n` +
                    `${fmt(p.messages)} messages sent.\n` +
                    `Group rank: #${rank} of ${D.memberCount}.\n` +
                    `Telling His Story. Touching Lives.`;

                if (
                    navigator.share &&
                    navigator.canShare &&
                    navigator.canShare({ files: [file] })
                ) {
                    await navigator.share({
                        title: 'My EBC Media Team Wrapped 2026',
                        text: shareText,
                        files: [file]
                    });

                    button.textContent = '↗ SHARE WRAPPED';

                } else {
                    downloadCard(blob);

                    try {
                        await navigator.clipboard.writeText(shareText);

                        alert(
                            'Your PNG has been downloaded and your sharing message copied. You can now share the image.'
                        );

                    } catch {
                        alert(
                            'Your PNG has been downloaded. You can now share it manually.'
                        );
                    }

                    button.textContent = '↗ SHARE WRAPPED';
                }

            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error(error);

                    alert(
                        'Unable to share your Wrapped. Please try downloading the PNG instead.'
                    );
                }

                button.textContent = '↗ SHARE WRAPPED';

            } finally {
                button.disabled = false;
            }
        });

        // Copy personal statistics
        $('#copy-card').addEventListener('click', async () => {
            const txt =
                `EBC MEDIA WRAPPED 2026\n` +
                `${p.name}\n` +
                `${fmt(p.messages)} messages\n` +
                `Group rank: #${rank} of ${D.memberCount}\n` +
                `${pct}% of group messages\n` +
                `${fmt(p.emojiCount)} emojis used\n` +
                `${fmt(p.voiceNotes)} voice notes\n` +
                `Most active day: ${activeDay}\n` +
                `Top chat hour: ${activeHour}\n` +
                `Award: ${personalAward}`;

            try {
                await navigator.clipboard.writeText(txt);
                $('#copy-card').textContent = '✓ COPIED';

            } catch {
                $('#copy-card').textContent = 'COPY NOT AVAILABLE';
            }
        });
    }

    input.addEventListener('input', renderSuggestions);

    input.addEventListener('keydown', e => {
        if (e.key === 'Enter') findMember();
    });

    $('#find-member').addEventListener('click', findMember);

    renderSuggestions();

    // --------------------------------------------------
    // PERSONAL PNG GENERATION
    // --------------------------------------------------

    function loadPersonalLogo() {
        return new Promise(resolve => {
            const logo = new Image();
            logo.crossOrigin = 'anonymous';

            logo.onload = () => resolve(logo);
            logo.onerror = () => resolve(null);

            logo.src = LOGO_URL;
        });
    }

    async function createPersonalCard(p, rank, pct, award, themeKey) {

        if (document.fonts) {
            await document.fonts.ready;
            await document.fonts.load('700 80px Fredoka');
        }

        const theme = themes[themeKey] || themes.midnight;
        const logo = await loadPersonalLogo();

        const canvas = document.createElement('canvas');
        canvas.width = 1080;

        const c = canvas.getContext('2d');
        const margin = 85;
        const contentWidth = canvas.width - margin * 2;

        const activeDay = p.mostActiveDay.date
            ? new Date(p.mostActiveDay.date + 'T12:00:00')
                .toLocaleDateString('en-US', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short'
                })
            : 'N/A';

        const stats = [
            ['GROUP RANK', `#${rank} OF ${D.memberCount}`],
            ['SHARE OF CHAT', `${pct}%`],
            ['EMOJIS USED', fmt(p.emojiCount)],
            ['VOICE NOTES', fmt(p.voiceNotes)],
            ['MOST ACTIVE DAY', activeDay],
            ['TOP CHAT HOUR', hourLabel(p.mostActiveHour.hour)]
        ];

        // Calculate name height
        c.font = '700 72px Fredoka';

        const nameLines = getCanvasLines(
            c,
            p.name,
            contentWidth,
            72
        );

        const nameHeight = nameLines.length * 86;

        const cardHeight = 1950 + nameHeight;

        canvas.height = cardHeight;

        // Background using the selected theme
        const gradient = c.createLinearGradient(
            0, 0, 1080, cardHeight
        );

        gradient.addColorStop(0, theme.background);
        gradient.addColorStop(0.55, theme.secondary);
        gradient.addColorStop(1, theme.background);

        c.fillStyle = gradient;
        c.fillRect(0, 0, canvas.width, cardHeight);

        // Decorative circles
        c.globalAlpha = 0.12;
        c.strokeStyle = theme.text;
        c.lineWidth = 3;

        c.beginPath();
        c.arc(950, 190, 180, 0, Math.PI * 2);
        c.stroke();

        c.beginPath();
        c.arc(100, cardHeight - 100, 230, 0, Math.PI * 2);
        c.stroke();

        c.globalAlpha = 1;

        let y = 95;

        // Logo container
        const logoSize = 145;
        const logoX = (canvas.width - logoSize) / 2;

        c.fillStyle = '#ffffff';
        c.beginPath();
        c.roundRect(logoX, y, logoSize, logoSize, 25);
        c.fill();

        if (logo) {
            const padding = 13;
            c.save();
            c.beginPath();
            c.roundRect(
                logoX + padding,
                y + padding,
                logoSize - padding * 2,
                logoSize - padding * 2,
                12
            );
            c.clip();

            c.drawImage(
                logo,
                logoX + padding,
                y + padding,
                logoSize - padding * 2,
                logoSize - padding * 2
            );

            c.restore();
        } else {
            c.fillStyle = '#171923';
            c.textAlign = 'center';
            c.font = '700 25px Fredoka';
            c.fillText('EBC MEDIA', canvas.width / 2, y + 80);
        }

        y += 205;

        // Branding
        c.textAlign = 'left';
        c.fillStyle = theme.accent;
        c.font = '600 38px Fredoka';
        c.fillText('EBC MEDIA TEAM', margin, y);

        y += 115;

        c.fillStyle = theme.text;
        c.font = '700 105px Fredoka';
        c.fillText('YOUR 2026', margin, y);

        y += 115;

        c.fillStyle = theme.accent;
        c.font = '700 112px Fredoka';
        c.fillText('WRAPPED', margin, y);

        y += 100;

        // Member name
        c.fillStyle = theme.text;
        c.font = '700 72px Fredoka';

        y = drawCanvasLines(
            c,
            nameLines,
            margin,
            y,
            86
        );

        y += 45;

        // Message count
        c.fillStyle = theme.accent;
        c.font = '700 145px Fredoka';

        const messageText = fmt(p.messages);

        if (c.measureText(messageText).width > contentWidth) {
            c.font = '700 105px Fredoka';
        }

        c.fillText(messageText, margin, y);

        y += 62;

        c.fillStyle = theme.text;
        c.font = '500 32px Fredoka';
        c.fillText('MESSAGES SENT', margin + 5, y);

        y += 85;

        // Six personal statistics
        const gap = 20;
        const boxWidth = (contentWidth - gap) / 2;
        const boxHeight = 145;

        for (let i = 0; i < stats.length; i++) {
            const col = i % 2;
            const row = Math.floor(i / 2);

            const x = margin + col * (boxWidth + gap);
            const boxY = y + row * (boxHeight + gap);

            c.fillStyle = theme.secondary;
            c.beginPath();
            c.roundRect(x, boxY, boxWidth, boxHeight, 24);
            c.fill();

            c.strokeStyle = theme.border;
            c.lineWidth = 2;
            c.stroke();

            c.textAlign = 'left';
            c.fillStyle = theme.accent;
            c.font = '600 25px Fredoka';

            c.fillText(
                stats[i][0],
                x + 25,
                boxY + 43
            );

            c.fillStyle = theme.text;
            c.font = '600 40px Fredoka';

            const valueLines = getCanvasLines(
                c,
                String(stats[i][1]),
                boxWidth - 50,
                40
            );

            drawCanvasLines(
                c,
                valueLines.slice(0, 2),
                x + 25,
                boxY + 98,
                43
            );
        }

        y += 3 * (boxHeight + gap) + 30;

        // Personal award
        c.fillStyle = theme.accent;
        c.font = '600 28px Fredoka';
        c.fillText('YOUR GROUP AWARD', margin, y);

        y += 62;

        c.fillStyle = theme.text;
        c.font = '700 48px Fredoka';

        const awardLines = getCanvasLines(
            c,
            award.toUpperCase(),
            contentWidth,
            48
        );

        y = drawCanvasLines(
            c,
            awardLines,
            margin,
            y,
            58
        );

        y += 65;

        // Footer
        c.fillStyle = theme.muted;
        c.font = '400 28px Fredoka';

        const footerLines = getCanvasLines(
            c,
            'TELLING HIS STORY. TOUCHING LIVES.',
            contentWidth,
            28
        );

        drawCanvasLines(
            c,
            footerLines,
            margin,
            y,
            38
        );

        return new Promise((resolve, reject) => {
            canvas.toBlob(blob => {
                if (blob) {
                    resolve(blob);
                } else {
                    reject(new Error('PNG generation failed.'));
                }
            }, 'image/png');
        });
    }

    // Wrap text to fit within the canvas
    function getCanvasLines(ctx, text, maxWidth, fontSize) {
        ctx.font = `600 ${fontSize}px Fredoka`;

        const words = String(text).split(/\s+/);
        const lines = [];
        let line = '';

        for (const word of words) {
            const test = line ? `${line} ${word}` : word;

            if (ctx.measureText(test).width > maxWidth && line) {
                lines.push(line);
                line = word;
            } else {
                line = test;
            }
        }

        if (line) lines.push(line);

        return lines;
    }

    // Draw wrapped lines
    function drawCanvasLines(ctx, lines, x, y, lineHeight) {
        lines.forEach(line => {
            ctx.fillText(line, x, y);
            y += lineHeight;
        });

        return y;
    }

    // Download generated PNG
    function downloadCard(blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'my-ebc-media-wrapped-2026.png';

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    // --------------------------------------------------
    // ORIGINAL MUSIC
    // --------------------------------------------------

    const melody = [
        523.25, 659.25, 783.99, 659.25,
        587.33, 698.46, 880, 698.46,
        523.25, 659.25, 783.99, 1046.5,
        880, 783.99, 659.25, 587.33
    ];

    function startMusic() {
        if (musicOn) return;

        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;

        audioCtx = audioCtx || new AC();
        audioCtx.resume();

        musicOn = true;
        $('#sound').textContent = 'MUSIC ON';

        const play = () => {
            if (!musicOn) return;

            const now = audioCtx.currentTime;
            const f = melody[step % melody.length];

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            const tone = audioCtx.createOscillator();
            const tg = audioCtx.createGain();

            osc.type = 'sine';
            osc.frequency.value = f;

            tone.type = 'triangle';
            tone.frequency.value = f / 2;

            gain.gain.setValueAtTime(.0001, now);
            gain.gain.exponentialRampToValueAtTime(.055, now + .035);
            gain.gain.exponentialRampToValueAtTime(.0001, now + .42);

            tg.gain.setValueAtTime(.0001, now);
            tg.gain.exponentialRampToValueAtTime(.018, now + .04);
            tg.gain.exponentialRampToValueAtTime(.0001, now + .5);

            osc.connect(gain).connect(audioCtx.destination);
            tone.connect(tg).connect(audioCtx.destination);

            osc.start(now);
            tone.start(now);

            osc.stop(now + .45);
            tone.stop(now + .52);

            step++;

            musicTimer = setTimeout(play, 390);
        };

        play();
    }

    function stopMusic() {
        musicOn = false;

        if (musicTimer) clearTimeout(musicTimer);

        $('#sound').textContent = 'MUSIC OFF';
    }

    $('#sound').addEventListener('click', () => {
        musicOn ? stopMusic() : startMusic();
    });

    // --------------------------------------------------
    // ORIGINAL SNOW EFFECT
    // --------------------------------------------------

    const snow = $('.snow');

    for (let i = 0; i < 24; i++) {
        const f = document.createElement('span');

        f.style.left = Math.random() * 100 + '%';
        f.style.animationDuration = (8 + Math.random() * 12) + 's';
        f.style.animationDelay = (-Math.random() * 15) + 's';
        f.style.opacity = (.2 + Math.random() * .6).toFixed(2);

        snow.appendChild(f);
    }

    // --------------------------------------------------
    // NEW WRAPPED FEATURES — STAGE 1
    // --------------------------------------------------

    const newFeatureStyles = document.createElement('style');

    newFeatureStyles.textContent = `
        .feature-slide {
            position: relative;
            overflow: hidden;
            isolation: isolate;
        }

        .feature-slide::before,
        .feature-slide::after {
            content: "";
            position: absolute;
            width: 230px;
            height: 230px;
            border-radius: 50%;
            filter: blur(2px);
            opacity: .12;
            z-index: -1;
            pointer-events: none;
        }

        .feature-slide::before {
            background: var(--lime, #d5ff35);
            top: -100px;
            right: -80px;
        }

        .feature-slide::after {
            background: var(--pink, #ff43ad);
            bottom: -110px;
            left: -90px;
        }

        .feature-content {
            width: min(100%, 760px);
            margin: 0 auto;
            padding: 35px 24px;
            text-align: center;
        }

        .feature-kicker {
            display: block;
            margin-bottom: 20px;
            color: var(--lime, #d5ff35);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 2px;
        }

        .feature-title {
            margin: 0 0 20px;
            font-size: clamp(34px, 8vw, 65px);
            font-weight: 700;
            line-height: 1.05;
            overflow-wrap: anywhere;
        }

        .feature-description {
            max-width: 540px;
            margin: 0 auto;
            color: var(--muted, #c4c2cc);
            font-size: clamp(14px, 3vw, 18px);
            line-height: 1.7;
        }

        .feature-number {
            display: block;
            margin: 25px 0 10px;
            color: var(--lime, #d5ff35);
            font-size: clamp(65px, 15vw, 110px);
            font-weight: 700;
            line-height: 1;
            font-variant-numeric: tabular-nums;
        }

        .feature-stat-label {
            display: block;
            color: var(--muted, #c4c2cc);
            font-size: 12px;
            letter-spacing: 2px;
        }

        .feature-highlight {
            margin: 25px auto 0;
            max-width: 500px;
            padding: 18px;
            border: 1px solid #ffffff25;
            border-radius: 18px;
            background: #ffffff0b;
        }

        .feature-highlight strong {
            display: block;
            margin-bottom: 7px;
            color: var(--lime, #d5ff35);
            font-size: 19px;
        }

        .feature-highlight span {
            color: var(--muted, #c4c2cc);
            font-size: 13px;
            line-height: 1.6;
        }

        .feature-month-card {
            max-width: 510px;
            margin: 25px auto;
            padding: 23px;
            border-radius: 20px;
            background: #ffffff10;
            border: 1px solid #ffffff25;
        }

        .feature-month-name {
            display: block;
            font-size: clamp(27px, 6vw, 43px);
            font-weight: 700;
            color: var(--lime, #d5ff35);
        }

        .feature-month-count {
            display: block;
            margin: 10px 0;
            font-size: clamp(43px, 10vw, 70px);
            font-weight: 700;
        }

        .feature-month-comparison {
            display: flex;
            justify-content: center;
            gap: 12px;
            flex-wrap: wrap;
            margin-top: 17px;
        }

        .feature-month-comparison span {
            padding: 9px 13px;
            border-radius: 30px;
            background: #ffffff12;
            font-size: 12px;
        }

        .feature-personality {
            display: inline-block;
            margin: 25px 0;
            padding: 13px 22px;
            border: 1px solid var(--lime, #d5ff35);
            border-radius: 999px;
            color: var(--lime, #d5ff35);
            font-size: clamp(17px, 4vw, 24px);
            font-weight: 700;
            letter-spacing: 1px;
        }

        .feature-evidence {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            max-width: 510px;
            margin: 25px auto;
        }

        .feature-evidence-item {
            padding: 17px 10px;
            border-radius: 16px;
            background: #ffffff0c;
            border: 1px solid #ffffff20;
        }

        .feature-evidence-item strong {
            display: block;
            margin-bottom: 7px;
            font-size: clamp(21px, 5vw, 29px);
            color: var(--lime, #d5ff35);
        }

        .feature-evidence-item small {
            color: var(--muted, #c4c2cc);
            font-size: 11px;
        }

        .feature-footer {
            margin-top: 35px;
            color: var(--muted, #c4c2cc);
            font-size: 12px;
            letter-spacing: 1.5px;
        }

        .feature-slide.active .feature-content > * {
            animation: featureReveal .7s both;
        }

        .feature-slide.active .feature-content > *:nth-child(2) {
            animation-delay: .12s;
        }

        .feature-slide.active .feature-content > *:nth-child(3) {
            animation-delay: .22s;
        }

        .feature-slide.active .feature-content > *:nth-child(4) {
            animation-delay: .32s;
        }

        .feature-slide.active .feature-content > *:nth-child(5) {
            animation-delay: .42s;
        }

        @keyframes featureReveal {
            from {
                opacity: 0;
                transform: translateY(24px) scale(.97);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @media(max-width: 480px) {
            .feature-content {
                padding: 25px 16px;
            }

            .feature-evidence {
                gap: 8px;
            }
        }
    `;

    document.head.appendChild(newFeatureStyles);

    // Helpers for the new slides
    const featureMonthDate = key =>
        new Date(key + '-01T12:00:00').toLocaleDateString(
            'en-US',
            { month: 'long', year: 'numeric' }
        );

    const featureTopMonth = [...D.months].sort(
        (a, b) => b.messages - a.messages
    )[0];

    const featurePreviousMonth = D.months.find(
        m => m.key === '2026-07'
    );

    const featurePeakDay = [...D.weekdays].sort(
        (a, b) => b.messages - a.messages
    )[0];

    const featureMonthShare = (
        featureTopMonth.messages / D.messageCount * 100
    ).toFixed(1);

    const featureSlideHTML = [
        // 1. Animated statistics
        `
        <section class="slide feature-slide">
            <div class="feature-content">
                <small class="feature-kicker">
                    THE YEAR IN NUMBERS
                </small>

                <h1 class="feature-title">
                    LOOK WHAT<br>WE DID!
                </h1>

                <span class="feature-number"
                    data-count="${D.messageCount}">0</span>

                <span class="feature-stat-label">
                    MESSAGES IN THE GROUP
                </span>

                <div class="feature-highlight">
                    <strong>${fmt(D.memberCount)} MEMBERS</strong>
                    <span>
                        One team. Many conversations.
                        A whole lot of memories.
                    </span>
                </div>

                <p class="feature-footer">
                    EVERY MESSAGE HELPED TELL OUR STORY
                </p>
            </div>
        </section>
        `,

        // 2. Team personality
        `
        <section class="slide feature-slide">
            <div class="feature-content">
                <small class="feature-kicker">
                    YOUR TEAM PERSONALITY
                </small>

                <h1 class="feature-title">
                    SO... WHO<br>ARE WE?
                </h1>

                <div class="feature-personality">
                    THE 9PM CREATIVE CREW
                </div>

                <p class="feature-description">
                    Your group chat comes alive in the evening.
                    9 PM is officially your busiest hour.
                </p>

                <div class="feature-evidence">
                    <div class="feature-evidence-item">
                        <strong>${fmt(D.peakHour.messages)}</strong>
                        <small>MESSAGES AT 9 PM</small>
                    </div>

                    <div class="feature-evidence-item">
                        <strong>${fmt(featurePeakDay.messages)}</strong>
                        <small>${escapeHtml(featurePeakDay.day.toUpperCase())} MESSAGES</small>
                    </div>
                </div>

                <p class="feature-description">
                    This is a playful identity based on your
                    group's messaging patterns.
                </p>

                <p class="feature-footer">
                    YOUR CHAT HAS ITS OWN RHYTHM
                </p>
            </div>
        </section>
        `,

        // 3. Monthly highlights
        `
        <section class="slide feature-slide">
            <div class="feature-content">
                <small class="feature-kicker">
                    MONTHLY HIGHLIGHT
                </small>

                <h1 class="feature-title">
                    ONE MONTH<br>STOLE THE SHOW.
                </h1>

                <div class="feature-month-card">
                    <span class="feature-month-name">
                        ${escapeHtml(featureTopMonth.label)}
                    </span>

                    <span class="feature-month-count"
                        data-count="${featureTopMonth.messages}">0</span>

                    <span class="feature-stat-label">
                        MESSAGES SENT
                    </span>

                    <div class="feature-month-comparison">
                        <span>
                            ${featureMonthShare}% OF ALL MESSAGES
                        </span>

                        ${featurePreviousMonth ? `
                            <span>
                                July: ${fmt(featurePreviousMonth.messages)}
                            </span>
                        ` : ''}
                    </div>
                </div>

                <p class="feature-description">
                    ${escapeHtml(featureMonthDate(featureTopMonth.key))}
                    was your most active month in the supplied
                    WhatsApp export.
                </p>

                <p class="feature-footer">
                    THAT WAS A BUSY MONTH!
                </p>
            </div>
        </section>
        `,

        // 4. Reflection
        `
        <section class="slide feature-slide">
            <div class="feature-content">
                <small class="feature-kicker">
                    A MOMENT TO REFLECT
                </small>

                <h1 class="feature-title">
                    MORE THAN<br>JUST MESSAGES.
                </h1>

                <p class="feature-description">
                    Looking back, this was more than a year
                    of conversations. It was a year of showing
                    up, sharing ideas, learning, serving and
                    growing together.
                </p>

                <div class="feature-highlight">
                    <strong>22 MEMBERS. ONE PURPOSE.</strong>
                    <span>
                        Every contribution mattered.
                        Every helping hand played a part.
                        Every moment became part of our story.
                    </span>
                </div>

                <div class="feature-personality">
                    TELLING HIS STORY.<br>
                    TOUCHING LIVES.
                </div>

                <p class="feature-footer">
                    THE WORK CONTINUES. THE MEMORIES REMAIN.
                </p>
            </div>
        </section>
        `,

        // 5. Thank-you experience
        `
        <section class="slide feature-slide">
            <div class="feature-content">
                <small class="feature-kicker">
                    THAT'S A WRAP!
                </small>

                <h1 class="feature-title">
                    THIS WAS<br>OUR STORY.
                </h1>

                <span class="feature-number">❤️</span>

                <p class="feature-description">
                    Every conversation, every contribution,
                    every shared moment helped make this year
                    what it was.
                </p>

                <div class="feature-highlight">
                    <strong>${escapeHtml(D.fullName)}</strong>
                    <span>
                        ${escapeHtml(D.motto)}
                    </span>
                </div>

                <h2 class="feature-title"
                    style="font-size:clamp(25px,6vw,42px);margin-top:30px">
                    THANK YOU!
                </h2>

                <p class="feature-footer">
                    EBC MEDIA TEAM WRAPPED 2026
                </p>
            </div>
        </section>
        `
    ];

    // Add the new slides to the existing slideshow
    const featureSlideContainer = slides[0]?.parentElement;

    if (featureSlideContainer) {
        featureSlideHTML.forEach(html => {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = html.trim();

            const newSlide = wrapper.firstElementChild;

            featureSlideContainer.appendChild(newSlide);
            slides.push(newSlide);

            // Add a progress indicator for this slide
            const part = document.createElement('span');
            part.innerHTML = '<i></i>';
            progress.appendChild(part);
        });
    }

    // Animate numbers whenever a new slide is opened
    const originalGo = go;

    go = function(n) {
        originalGo(n);

        const activeSlide = slides[current];

        if (!activeSlide) return;

        activeSlide.querySelectorAll('[data-count]')
            .forEach(element => {
                const target = Number(element.dataset.count);

                if (!Number.isFinite(target)) return;

                element.textContent = '0';

                const duration = 1200;
                const startTime = performance.now();

                function countFrame(now) {
                    const elapsed = now - startTime;
                    const progressValue = Math.min(
                        elapsed / duration,
                        1
                    );

                    const eased = 1 - Math.pow(
                        1 - progressValue,
                        4
                    );

                    element.textContent = fmt(
                        Math.round(target * eased)
                    );

                    if (progressValue < 1) {
                        requestAnimationFrame(countFrame);
                    }
                }

                requestAnimationFrame(countFrame);
            });
    };

    // End of Stage 1 feature additions

    updateProgress();

    // Original slide click navigation
    document.addEventListener('click', e => {
        if ($('#personal-wrapped-modal')?.classList.contains('open')) return;

        const slide = e.target.closest('.slide');

        if (!slide || !slide.classList.contains('active')) return;

        if (e.target.closest('button,input,a,label')) return;

        if (e.clientX < window.innerWidth * .32) {
            back();
        } else {
            next();
        }
    });

})();

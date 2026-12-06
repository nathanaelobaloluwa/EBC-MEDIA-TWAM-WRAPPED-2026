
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

    // Personal Wrapped search
    const input = $('#member-search');
    const suggestions = $('#suggestions');
    const result = $('#personal-result');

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

                <small class="kicker">
                    YOUR EBC MEDIA WRAPPED 2026
                </small>

                <div class="name">
                    ${escapeHtml(p.name)}
                </div>

                <div class="personal-count">
                    ${fmt(p.messages)}
                </div>

                <small>MESSAGES SENT</small>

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
                    personalAward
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
                    personalAward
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

    // Generate a complete high-resolution personal PNG
    async function createPersonalCard(p, rank, pct, award) {

        if (document.fonts) {
            await document.fonts.ready;
            await document.fonts.load('700 80px Fredoka');
        }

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

        const cardHeight = Math.max(1650, 1390 + nameHeight);

        canvas.height = cardHeight;

        // Background
        const gradient = c.createLinearGradient(
            0, 0, 1080, cardHeight
        );

        gradient.addColorStop(0, '#09090d');
        gradient.addColorStop(0.55, '#343bff');
        gradient.addColorStop(1, '#ff43ad');

        c.fillStyle = gradient;
        c.fillRect(0, 0, canvas.width, cardHeight);

        // Decorative circles
        c.globalAlpha = 0.12;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 3;

        c.beginPath();
        c.arc(950, 190, 180, 0, Math.PI * 2);
        c.stroke();

        c.beginPath();
        c.arc(100, cardHeight - 100, 230, 0, Math.PI * 2);
        c.stroke();

        c.globalAlpha = 1;

        let y = 115;

        // Branding
        c.textAlign = 'left';
        c.fillStyle = '#d5ff35';
        c.font = '600 38px Fredoka';
        c.fillText('EBC MEDIA TEAM', margin, y);

        y += 145;

        c.fillStyle = '#ffffff';
        c.font = '700 105px Fredoka';
        c.fillText('YOUR 2026', margin, y);

        y += 115;

        c.fillStyle = '#d5ff35';
        c.font = '700 112px Fredoka';
        c.fillText('WRAPPED', margin, y);

        y += 100;

        // Member name
        c.fillStyle = '#ffffff';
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
        c.fillStyle = '#d5ff35';
        c.font = '700 145px Fredoka';

        const messageText = fmt(p.messages);

        if (c.measureText(messageText).width > contentWidth) {
            c.font = '700 105px Fredoka';
        }

        c.fillText(messageText, margin, y);

        y += 62;

        c.fillStyle = '#ffffff';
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

            c.fillStyle = '#ffffff20';
            c.beginPath();
            c.roundRect(x, boxY, boxWidth, boxHeight, 24);
            c.fill();

            c.textAlign = 'left';
            c.fillStyle = '#d5ff35';
            c.font = '600 25px Fredoka';

            c.fillText(
                stats[i][0],
                x + 25,
                boxY + 43
            );

            c.fillStyle = '#ffffff';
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
        c.fillStyle = '#d5ff35';
        c.font = '600 28px Fredoka';
        c.fillText('YOUR GROUP AWARD', margin, y);

        y += 62;

        c.fillStyle = '#ff43ad';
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

        y += 45;

        // Footer
        c.fillStyle = '#ffffff';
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

        // Convert canvas to PNG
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

    // Original festive instrumental motif generated locally with Web Audio.
    // No external song or copyrighted recording is used.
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

    // Original snow effect
    const snow = $('.snow');

    for (let i = 0; i < 24; i++) {
        const f = document.createElement('span');

        f.style.left = Math.random() * 100 + '%';
        f.style.animationDuration = (8 + Math.random() * 12) + 's';
        f.style.animationDelay = (-Math.random() * 15) + 's';
        f.style.opacity = (.2 + Math.random() * .6).toFixed(2);

        snow.appendChild(f);
    }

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

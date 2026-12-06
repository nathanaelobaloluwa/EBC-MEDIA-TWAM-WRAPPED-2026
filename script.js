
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

        // 4. Thank-you experience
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

const audio = new Audio()
const updates = []
let active = ''

function refreshAll() {
    updates.forEach(function (update) {
        update()
    })
}

function startSound(src, who) {
    active = who
    audio.src = src
    audio.play().catch(function () { })
    refreshAll()
}

function toggleSound() {
    if (audio.paused) {
        audio.play().catch(function () { })
    } else {
        audio.pause()
    }
}

function toggleOrStart(src, who) {
    if (active === who) {
        toggleSound()
    } else {
        startSound(src, who)
    }
}

function onSettleEnd(element) {
    element.addEventListener('animationend', function (event) {
        if (event.animationName === 'settle') element.classList.remove('settle')
    })
}

function syncSettle(target, settleElement, activeClass, wasPlaying, isPlaying) {
    if (isPlaying && !wasPlaying) {
        settleElement.classList.remove('settle')
        target.classList.add(activeClass)
    }
    if (!isPlaying && wasPlaying) {
        target.classList.remove(activeClass)
        settleElement.classList.add('settle')
    }
    return isPlaying
}

audio.addEventListener('play', refreshAll)
audio.addEventListener('pause', refreshAll)
audio.addEventListener('timeupdate', refreshAll)
audio.addEventListener('loadedmetadata', refreshAll)

function makePlayer(id, who, src) {
    const box = find(id)
    if (!box) return null

    const player = {
        box: box,
        who: who,
        src: src,
        length: '00:00',
        button: find('.play', box),
        bar: find('.bar', box),
        fill: find('.bar i', box),
        time: find('.time', box),
        sticks: []
    }

    const wave = document.createElement('div')
    wave.className = 'wave'
    for (let i = 0; i < 46; i++) {
        const stick = document.createElement('s')
        stick.style.setProperty('--h', 0.3 + Math.abs(Math.sin(i * 1.7)) * 0.7)
        stick.style.animationDelay = -Math.random() * 0.5 + 's'
        stick.style.animationDuration = 0.35 + Math.random() * 0.4 + 's'
        wave.appendChild(stick)
        player.sticks.push(stick)
    }
    player.bar.appendChild(wave)

    const probe = new Audio(src)
    probe.preload = 'metadata'
    probe.addEventListener('loadedmetadata', function () {
        player.length = formatTime(probe.duration)
        refreshAll()
    })

    return player
}

function updatePlayer(player) {
    const mine = active === player.who
    const playing = mine && !audio.paused

    player.button.classList.toggle('on', playing)
    player.box.classList.toggle('live', playing)

    if (mine && audio.duration) {
        const part = audio.currentTime / audio.duration
        player.fill.style.width = part * 100 + '%'
        player.time.textContent = formatTime(audio.currentTime) + '-' + formatTime(audio.duration)
        const passed = Math.floor(part * player.sticks.length)
        player.sticks.forEach(function (stick, i) {
            stick.classList.toggle('done', i < passed)
        })
    }

    if (!mine) {
        player.fill.style.width = '0%'
        player.time.textContent = '00:00-' + player.length
        player.sticks.forEach(function (stick) {
            stick.classList.remove('done')
        })
    }
}

function seekTo(player, event) {
    const box = player.bar.getBoundingClientRect()
    const part = (event.clientX - box.left) / box.width

    if (audio.duration) {
        audio.currentTime = part * audio.duration
    } else {
        audio.addEventListener('loadedmetadata', function () {
            audio.currentTime = part * audio.duration
        }, { once: true })
    }
}

function initPlayers() {
    const heroPlayer = makePlayer('#hero-player', 'hero', 'music/war-for-love.mp3')
    const mainPlayer = makePlayer('#main-player', 'main', 'music/how-you-love-me.mp3')
    const tracks = findAll('.tracks li')
    const players = [heroPlayer, mainPlayer].filter(Boolean)

    players.forEach(function (player) {
        updates.push(function () {
            updatePlayer(player)
        })

        player.button.addEventListener('click', function () {
            toggleOrStart(player.src, player.who)
        })

        player.bar.addEventListener('click', function (event) {
            if (active !== player.who) startSound(player.src, player.who)
            seekTo(player, event)
        })
    })

    if (!mainPlayer) return

    function playTrack(item) {
        tracks.forEach(function (li) {
            li.classList.remove('on')
        })
        item.classList.add('on')
        mainPlayer.src = item.dataset.src
        mainPlayer.fill.style.width = '0%'
        startSound(item.dataset.src, 'main')
    }

    tracks.forEach(function (item) {
        item.addEventListener('click', function () {
            playTrack(item)
        })
    })
    tracks[0].classList.add('on')

    audio.addEventListener('ended', function () {
        if (active === 'main') {
            const index = tracks.findIndex(function (li) {
                return li.classList.contains('on')
            })
            playTrack(tracks[(index + 1) % tracks.length])
        }
        if (active === 'hero') {
            active = ''
            refreshAll()
        }
    })
}

function initDisc() {
    const disc = find('#disc')
    if (!disc) return

    const spinner = find('.disc-spin', disc)
    let angle = 0
    let speed = 0
    let dragging = false
    let lastPointer = 0
    let spinning = false

    function pointerAngle(event) {
        const box = disc.getBoundingClientRect()
        const x = event.clientX - (box.left + box.width / 2)
        const y = event.clientY - (box.top + box.height / 2)
        return Math.atan2(y, x) * 180 / Math.PI
    }

    updates.push(function () {
        spinning = syncSettle(disc, disc, 'spin', spinning, active === 'main' && !audio.paused)
    })

    onSettleEnd(disc)

    disc.addEventListener('pointerdown', function (event) {
        event.preventDefault()
        dragging = true
        lastPointer = pointerAngle(event)
        disc.setPointerCapture(event.pointerId)
        disc.classList.add('grab')
    })

    disc.addEventListener('pointermove', function (event) {
        if (!dragging) return
        const next = pointerAngle(event)
        let delta = next - lastPointer
        if (delta > 180) delta -= 360
        if (delta < -180) delta += 360
        lastPointer = next
        angle += delta
        speed = delta
        if (active === 'main' && audio.duration) {
            const time = audio.currentTime + delta / 360 * 2
            audio.currentTime = clamp(time, 0, audio.duration)
        }
    })

    function release() {
        dragging = false
        disc.classList.remove('grab')
    }
    disc.addEventListener('pointerup', release)
    disc.addEventListener('pointercancel', release)

    function turn() {
        if (!dragging) {
            const target = spinning ? 1.6 : 0
            speed += (target - speed) * 0.04
            angle += speed
        }
        spinner.style.transform = 'rotate(' + angle + 'deg)'
        requestAnimationFrame(turn)
    }
    turn()
}

function makePath(x, y, w, h, r, count, cornersOnly) {
    const straightW = w - 2 * r
    const straightH = h - 2 * r
    const arc = Math.PI * r / 2

    function corner(cx, cy, angle) {
        return {
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r,
            nx: Math.cos(angle),
            ny: Math.sin(angle)
        }
    }

    const parts = [
        { length: straightW, at: s => ({ x: x + r + s, y: y, nx: 0, ny: -1 }) },
        { length: arc, isArc: true, at: s => corner(x + w - r, y + r, -Math.PI / 2 + s / r) },
        { length: straightH, at: s => ({ x: x + w, y: y + r + s, nx: 1, ny: 0 }) },
        { length: arc, isArc: true, at: s => corner(x + w - r, y + h - r, s / r) },
        { length: straightW, at: s => ({ x: x + w - r - s, y: y + h, nx: 0, ny: 1 }) },
        { length: arc, isArc: true, at: s => corner(x + r, y + h - r, Math.PI / 2 + s / r) },
        { length: straightH, at: s => ({ x: x, y: y + h - r - s, nx: -1, ny: 0 }) },
        { length: arc, isArc: true, at: s => corner(x + r, y + r, Math.PI + s / r) }
    ]
    const total = parts.reduce((sum, part) => sum + part.length, 0)
    const points = []

    for (let i = 0; i < count; i++) {
        let distance = i / count * total
        for (const part of parts) {
            if (distance < part.length) {
                const point = part.at(distance)
                const edge = Math.min(distance, part.length - distance)
                const fade = Math.pow(Math.max(0, 1 - edge / (part.length * 0.35)), 2)
                point.weight = !cornersOnly || part.isArc ? 1 : fade
                points.push(point)
                break
            }
            distance -= part.length
        }
    }
    return points
}

function drawBars(ctx, points, time, level, maxLength, getColor, dash, floor) {
    ctx.lineWidth = 2.6
    ctx.setLineDash(dash)
    points.forEach(function (point, i) {
        const wave = Math.abs(Math.sin(i * 0.23 + time * 3.1)) * 0.5 + Math.abs(Math.sin(i * 0.07 - time * 2.3)) * 0.5
        const beat = 0.6 + 0.4 * Math.pow(Math.abs(Math.sin(time * 5.5)), 3)
        const strength = floor + (1 - floor) * point.weight
        const length = 2 + wave * beat * maxLength * level * strength
        ctx.strokeStyle = getColor(point, i / points.length)
        ctx.beginPath()
        ctx.moveTo(point.x, point.y)
        ctx.lineTo(point.x + point.nx * length, point.y + point.ny * length)
        ctx.stroke()
    })
}

function makeVisualizer(card) {
    const art = find('.art', card)
    const outer = document.createElement('canvas')
    const inner = document.createElement('canvas')
    outer.className = 'eq-outer'
    inner.className = 'eq-inner'
    card.prepend(outer)
    card.insertBefore(inner, art)
    const outerCtx = outer.getContext('2d')
    const innerCtx = inner.getContext('2d')
    const pad = 80
    let outerPoints = []
    let outerTop = 0
    let outerHeight = 1
    let innerPoints = []
    let level = 0
    let running = false

    function fit() {
        const ratio = window.devicePixelRatio || 1
        const width = card.offsetWidth
        const height = card.offsetHeight
        outer.style.width = width + pad * 2 + 'px'
        outer.style.height = height + pad * 2 + 'px'
        outer.width = (width + pad * 2) * ratio
        outer.height = (height + pad * 2) * ratio
        inner.width = width * ratio
        inner.height = height * ratio
        outerCtx.setTransform(ratio, 0, 0, ratio, 0, 0)
        innerCtx.setTransform(ratio, 0, 0, ratio, 0, 0)
        outerTop = pad - 3
        outerHeight = height + 6
        outerPoints = makePath(pad - 3, pad - 3, width + 6, height + 6, 34, 300, true)
        const artWidth = art.offsetWidth * 1.14
        const artHeight = art.offsetHeight * 1.14
        const artX = art.offsetLeft + art.offsetWidth / 2 - artWidth / 2
        const artY = art.offsetTop + art.offsetHeight / 2 - artHeight / 2
        innerPoints = makePath(artX, artY, artWidth, artHeight, 6, 150, false)
    }

    function outerColor(point) {
        const down = clamp((point.y - outerTop) / outerHeight, 0, 1)
        const purple = Math.max(0, down - 0.5) * 2
        const hue = 195 + 75 * purple
        const light = 96 - 24 * Math.min(1, down * 2)
        const saturation = 60 + 25 * Math.min(1, down * 2)
        return 'hsl(' + hue + ', ' + saturation + '%, ' + light + '%)'
    }

    function innerColor(point, t) {
        return 'hsl(' + (150 + 30 * Math.sin(t * Math.PI * 6)) + ', 75%, 46%)'
    }

    function frame(now) {
        const target = card.classList.contains('playing') ? 1 : 0
        level += (target - level) * 0.08
        const time = now / 1000
        outerCtx.clearRect(0, 0, outer.width, outer.height)
        innerCtx.clearRect(0, 0, inner.width, inner.height)
        if (level > 0.02) {
            drawBars(outerCtx, outerPoints, time, level, 80, outerColor, [], 0.1)
            drawBars(innerCtx, innerPoints, time + 1.7, level, 30, innerColor, [4, 1.5], 1)
        }
        if (target === 1 || level > 0.02) {
            requestAnimationFrame(frame)
        } else {
            running = false
        }
    }

    return function () {
        fit()
        if (!running) {
            running = true
            requestAnimationFrame(frame)
        }
    }
}

function initBelieve() {
    const card = find('#believe')
    if (!card) return

    addTilt(card)
    const startWave = makeVisualizer(card)
    let wasPlaying = false

    updates.push(function () {
        const playing = active === 'believe' && !audio.paused
        card.classList.toggle('playing', playing)
        if (playing && !wasPlaying) startWave()
        wasPlaying = playing
    })

    card.addEventListener('click', function (event) {
        if (event.target.closest('.more')) return
        toggleOrStart('music/believe.mp3', 'believe')
    })

    card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            card.click()
        }
    })
}

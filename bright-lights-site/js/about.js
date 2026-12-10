function initCounters() {
    function runCounter(element) {
        const target = Number(element.dataset.count)
        const from = Number(element.dataset.from || 0)
        const start = performance.now()

        function tick(now) {
            const part = clamp((now - start) / 1800, 0, 1)
            const eased = 1 - Math.pow(1 - part, 3)
            element.firstChild.textContent = Math.round(from + (target - from) * eased)
            if (part < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
    }

    observeOnce('[data-count]', runCounter, 0.6)
}

function initAbout() {
    const title = find('.ab-title')
    if (title) {
        const area = title.parentElement
        let inside = false
        let mouseX = 0
        let mouseY = 0
        let lightX = -400
        let lightY = 0

        area.addEventListener('mousemove', function (event) {
            const box = title.getBoundingClientRect()
            mouseX = event.clientX - box.left
            mouseY = event.clientY - box.top
            inside = true
        })
        area.addEventListener('mouseleave', function () {
            inside = false
        })

        function moveLight(now) {
            const targetX = inside ? mouseX : title.offsetWidth * (0.5 + 0.42 * Math.sin(now / 1100))
            const targetY = inside ? mouseY : title.offsetHeight * (0.5 + 0.3 * Math.cos(now / 1500))
            lightX += (targetX - lightX) * 0.12
            lightY += (targetY - lightY) * 0.12
            title.style.setProperty('--x', lightX + 'px')
            title.style.setProperty('--y', lightY + 'px')
            requestAnimationFrame(moveLight)
        }
        requestAnimationFrame(moveLight)
    }

    const story = find('#abStory')
    if (story) {
        const words = story.textContent.trim().split(/\s+/)
        story.textContent = ''
        words.forEach(function (word) {
            const span = document.createElement('span')
            span.className = 'w'
            span.textContent = word + ' '
            story.appendChild(span)
        })
        const spans = [...story.children]

        function lightWords() {
            const box = story.getBoundingClientRect()
            const part = clamp((window.innerHeight * 0.85 - box.top) / (box.height + window.innerHeight * 0.35), 0, 1)
            const count = Math.round(part * spans.length)
            spans.forEach(function (span, i) {
                span.classList.toggle('on', i < count)
            })
        }
        window.addEventListener('scroll', lightWords)
        lightWords()
    }

    const rows = findAll('.ab-row')
    if (rows.length) {
        rows.forEach(function (row) {
            const track = row.firstElementChild
            track.innerHTML += track.innerHTML
        })
        let offset = 0
        let lastY = window.scrollY
        let boost = 0

        function slide() {
            const moved = window.scrollY - lastY
            lastY = window.scrollY
            boost += (Math.abs(moved) - boost) * 0.1
            offset += 0.7 + boost * 0.6
            rows.forEach(function (row, i) {
                const track = row.firstElementChild
                const half = track.scrollWidth / 2
                const x = offset % half
                track.style.transform = 'translateX(' + (i % 2 === 0 ? -x : x - half) + 'px)'
            })
            requestAnimationFrame(slide)
        }
        slide()
    }

    const steps = find('.ab-steps')
    if (steps) {
        const fill = find('.ab-fill')
        const items = findAll('.ab-step')

        function growLine() {
            const box = steps.getBoundingClientRect()
            const part = clamp((window.innerHeight * 0.6 - box.top) / box.height, 0, 1)
            fill.style.height = part * 100 + '%'
            items.forEach(function (item) {
                item.classList.toggle('on', item.getBoundingClientRect().top < window.innerHeight * 0.62)
            })
        }
        window.addEventListener('scroll', growLine)
        growLine()
    }
}

initCounters()
initAbout()

function find(selector, parent) {
    return (parent || document).querySelector(selector)
}

function findAll(selector, parent) {
    return [...(parent || document).querySelectorAll(selector)]
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max)
}

function formatTime(seconds) {
    seconds = Math.floor(seconds || 0)
    const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
    const rest = String(seconds % 60).padStart(2, '0')
    return minutes + ':' + rest
}

function addTilt(element) {
    element.addEventListener('mousemove', function (event) {
        if (event.target.closest('.more')) return
        const box = element.getBoundingClientRect()
        const x = (event.clientX - box.left) / box.width
        const y = (event.clientY - box.top) / box.height
        element.style.setProperty('--ry', (x - 0.5) * 20 + 'deg')
        element.style.setProperty('--rx', (0.5 - y) * 16 + 'deg')
        element.style.setProperty('--mx', x * 100 + '%')
        element.style.setProperty('--my', y * 100 + '%')
    })
    element.addEventListener('mouseenter', function () {
        element.classList.add('on')
    })
    element.addEventListener('mouseleave', function () {
        element.classList.remove('on')
        element.style.setProperty('--rx', '0deg')
        element.style.setProperty('--ry', '0deg')
    })
}

function observeOnce(selector, onEnter, threshold) {
    const watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                onEnter(entry.target)
                watcher.unobserve(entry.target)
            }
        })
    }, { threshold: threshold })

    findAll(selector).forEach(function (item) {
        watcher.observe(item)
    })
    return watcher
}

function revealOnScroll(selector, startClass, doneClass, threshold) {
    if (startClass) {
        findAll(selector).forEach(function (item) {
            item.classList.add(startClass)
        })
    }
    observeOnce(selector, function (item) {
        item.classList.add(doneClass)
    }, threshold)
}

function initMagnet() {
    findAll('[data-magnet]').forEach(function (element) {
        element.addEventListener('mousemove', function (event) {
            const box = element.getBoundingClientRect()
            const dx = event.clientX - (box.left + box.width / 2)
            const dy = event.clientY - (box.top + box.height / 2)
            element.style.transform = 'translate(' + clamp(dx * 0.3, -14, 14) + 'px, ' + clamp(dy * 0.3, -14, 14) + 'px)'
        })
        element.addEventListener('mouseleave', function () {
            element.style.transform = ''
        })
    })
}

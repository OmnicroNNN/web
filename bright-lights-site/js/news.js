function initNews() {
    const rows = findAll('.nw-row')
    if (!rows.length) return

    const filters = findAll('.nw-filter')
    const preview = find('.nw-preview')
    const previewImage = find('img', preview)
    let mouseX = 0
    let mouseY = 0
    let boxX = 0
    let boxY = 0

    filters.forEach(function (button) {
        button.addEventListener('click', function () {
            filters.forEach(function (other) {
                other.classList.remove('on')
            })
            button.classList.add('on')
            rows.forEach(function (row) {
                const show = button.dataset.tag === 'all' || row.dataset.tag === button.dataset.tag
                row.classList.toggle('hide', !show)
                row.classList.remove('open')
            })
        })
    })

    rows.forEach(function (row) {
        find('.nw-head', row).addEventListener('click', function () {
            const wasOpen = row.classList.contains('open')
            rows.forEach(function (other) {
                other.classList.remove('open')
            })
            if (!wasOpen) row.classList.add('open')
        })
        row.addEventListener('mouseenter', function () {
            previewImage.src = row.dataset.img
            preview.classList.add('show')
        })
        row.addEventListener('mouseleave', function () {
            preview.classList.remove('show')
        })
    })

    document.addEventListener('mousemove', function (event) {
        mouseX = event.clientX
        mouseY = event.clientY
    })

    function followMouse() {
        boxX += (mouseX - boxX) * 0.12
        boxY += (mouseY - boxY) * 0.12
        const tilt = clamp((mouseX - boxX) * 0.06, -10, 10)
        preview.style.transform = 'translate(' + (boxX + 40) + 'px, ' + (boxY - 190) + 'px) rotate(' + tilt + 'deg)'
        requestAnimationFrame(followMouse)
    }
    followMouse()
}

initNews()

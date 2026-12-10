startGate()
initMenu()
initMagnet()

revealOnScroll('.about, .quote, .music, .gallery, .tours, .foot', 'reveal', 'show', 0.12)
revealOnScroll('.rv, .ab-photo, .ct-hero', '', 'in', 0.15)

document.addEventListener('dragstart', function (event) {
    event.preventDefault()
})

function initSlider() {
    const slider = find('.slider')
    const arrows = findAll('.arr')
    if (!slider || arrows.length !== 2) return

    function updateArrows() {
        const end = slider.scrollWidth - slider.clientWidth - 2
        arrows[0].classList.toggle('off', slider.scrollLeft <= 2)
        arrows[1].classList.toggle('off', slider.scrollLeft >= end)
    }

    arrows.forEach(function (button) {
        button.addEventListener('click', function () {
            const step = slider.firstElementChild.offsetWidth * 1.03
            slider.scrollBy({ left: Number(button.dataset.d) * step, behavior: 'smooth' })
        })
    })

    slider.addEventListener('scroll', updateArrows)
    updateArrows()
}

initPlayers()
initDisc()
initBelieve()
initSlider()

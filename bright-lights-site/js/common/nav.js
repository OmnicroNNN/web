function initMenu() {
    const navbar = find('.nav')
    const hero = find('.hero')
    const burger = find('.burger')

    function onScroll() {
        navbar.classList.toggle('solid', window.scrollY > 40)
        if (hero) {
            hero.style.backgroundPositionY = 'calc(50% + ' + window.scrollY * 0.18 + 'px)'
        }
    }
    window.addEventListener('scroll', onScroll)
    onScroll()

    if (!burger) return

    burger.addEventListener('click', function () {
        const open = navbar.classList.toggle('open')
        burger.setAttribute('aria-expanded', open)
    })
    findAll('.nav nav a').forEach(function (link) {
        link.addEventListener('click', function () {
            navbar.classList.remove('open')
        })
    })
}

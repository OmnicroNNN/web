function startGate() {
    const root = document.documentElement
    let seen = false
    try {
        seen = sessionStorage.getItem('n3-seen') === '1'
    } catch (error) { }

    if (seen) {
        root.classList.remove('gate-on')
        return
    }

    try {
        sessionStorage.setItem('n3-seen', '1')
    } catch (error) { }

    const gate = document.createElement('div')
    gate.id = 'gate'
    gate.innerHTML =
        '<div class="gate-box">' +
        '<div class="gate-stage">' +
        '<p class="gate-small">Этот сайт сделал</p>' +
        '<h1 class="gate-logo"><span class="gate-n">N</span><span class="gate-three">3</span></h1>' +
        '<span class="gate-line"></span>' +
        '<p class="gate-tag">учебный проект</p>' +
        '</div>' +
        '</div>'
    document.body.prepend(gate)

    const stage = find('.gate-stage', gate)

    setTimeout(function () {
        stage.classList.add('out')
    }, 4700)

    setTimeout(function () {
        root.classList.remove('gate-on')
        gate.classList.add('leave')
        setTimeout(function () {
            gate.remove()
        }, 1400)
    }, 5500)
}

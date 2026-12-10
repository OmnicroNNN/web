function initTours() {
    const tickets = findAll('.tr-ticket')
    if (!tickets.length) return

    function stackTickets() {
        tickets.forEach(function (ticket, i) {
            const next = tickets[i + 1]
            if (!next) return
            const gap = next.getBoundingClientRect().top - ticket.getBoundingClientRect().top
            const part = clamp(1 - gap / (ticket.offsetHeight + 44), 0, 1)
            ticket.style.transform = 'scale(' + (1 - 0.06 * part) + ')'
            ticket.style.filter = 'brightness(' + (1 - 0.45 * part) + ')'
        })
    }
    window.addEventListener('scroll', stackTickets)
    stackTickets()
}

initTours()

function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
        return
    }
    const area = document.createElement('textarea')
    area.value = text
    document.body.appendChild(area)
    area.select()
    document.execCommand('copy')
    area.remove()
}

function initContacts() {
    const mail = find('.ct-mail')
    const toast = find('.ct-toast')
    const form = find('.ct-form')
    if (!mail) return

    mail.addEventListener('click', function () {
        copyText(mail.dataset.mail)
        toast.classList.add('show')
        setTimeout(function () {
            toast.classList.remove('show')
        }, 1800)
    })

    form.addEventListener('submit', function (event) {
        event.preventDefault()
        const data = new FormData(form)
        const body = 'От: ' + data.get('name') + ' (' + data.get('email') + ')\n\n' + data.get('message')
        const link = 'mailto:' + mail.dataset.mail + '?subject=' + encodeURIComponent('Сообщение с сайта Bright Lights') + '&body=' + encodeURIComponent(body)
        form.classList.add('sent')
        find('.ct-note').textContent = 'Готово, сейчас откроется почта с твоим письмом.'
        setTimeout(function () {
            window.location.href = link
        }, 1400)
        setTimeout(function () {
            form.classList.remove('sent')
            form.reset()
        }, 4200)
    })
}

initContacts()

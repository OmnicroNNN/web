function initAlbums() {
    const shelf = find('.shelf')
    const albums = findAll('.album')
    if (!albums.length) return

    let opened = null

    function closeAlbum() {
        if (!opened) return
        opened = null
        active = ''
        audio.pause()
        refreshAll()
    }

    function openAlbum(album) {
        opened = album
        startSound(album.dataset.src, 'album')
    }

    updates.push(function () {
        albums.forEach(function (album) {
            const coin = find('.coin', album)
            const playing = album === opened && !audio.paused
            album.classList.toggle('open', album === opened)
            album.wasPlaying = syncSettle(album, coin, 'playing', album.wasPlaying, playing)
        })
        shelf.classList.toggle('dim', opened !== null)
    })

    albums.forEach(function (album) {
        const sleeve = find('.sleeve', album)
        const button = find('.vplay', album)
        const coin = find('.coin', album)

        addTilt(sleeve)

        onSettleEnd(coin)

        sleeve.addEventListener('click', function (event) {
            event.stopPropagation()
            if (opened === album) {
                closeAlbum()
            } else {
                openAlbum(album)
            }
        })

        button.addEventListener('click', function (event) {
            event.stopPropagation()
            toggleSound()
        })
    })

    document.addEventListener('click', function (event) {
        if (event.target.closest('a')) return
        closeAlbum()
    })

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeAlbum()
    })
}

initAlbums()

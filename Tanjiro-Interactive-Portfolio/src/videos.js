const video = document.getElementById('mainVideo');
const player = document.getElementById('cinemaPlayer');
const intro = document.getElementById('cinemaIntro');
const enterButton = document.getElementById('enterCinema');

if (video && player && intro && enterButton) {

    // INITIAL STATE
    video.pause();
    video.currentTime = 0;
    intro.classList.remove('hidden');
    document.body.classList.remove('cinema-active');

    // ENTER CINEMA

    
    enterButton.addEventListener('click', async () => {

        intro.classList.add('hidden');
        document.body.classList.add('cinema-active');

        video.currentTime = 0;
        video.muted = false;

        try {
            await video.play();

            if (!document.fullscreenElement) {
                await player.requestFullscreen();
            }

        } catch (error) {
            console.warn('Cinema mode unavailable:', error);
        }
    });

    // VIDEO FINISHED
    video.addEventListener('ended', async () => {

        video.pause();

        if (document.fullscreenElement) {
            await document.exitFullscreen();
        }

        // Stay on Videos page. Do not show intro again.
        document.body.classList.remove('cinema-active');
    });

    // ESCAPE / EXIT FULLSCREEN
    document.addEventListener('fullscreenchange', () => {

        if (!document.fullscreenElement) {
            document.body.classList.remove('cinema-active');
        }

    });

}

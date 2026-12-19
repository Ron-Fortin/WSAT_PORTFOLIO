console.log("MAIN.JS IS RUNNING!");
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/* =====================================
   THREE.JS TANJIRO CHARACTER
===================================== */

const container = document.getElementById('character');
console.log("Three.js started!");
console.log("Character container:", container);
console.log("Model URL:", new URL('./models/tanjiro_fixed.glb', document.baseURI).href);

if (container) {

    console.log("Container width:", container.clientWidth);
    console.log("Container height:", container.clientHeight);
    console.log("Canvas count:", container.querySelectorAll('canvas').length);

    // SCENE
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        35,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    camera.position.set(0, 1.5, 7);

    // RENDERER
    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);

    // LIGHTING
    scene.add(new THREE.AmbientLight(0xffffff, 2));

    const mainLight = new THREE.DirectionalLight(0xffffff, 3);
    mainLight.position.set(3, 5, 5);
    scene.add(mainLight);

    const blueLight = new THREE.PointLight(0x35cfff, 30);
    blueLight.position.set(-3, 2, 2);
    scene.add(blueLight);

    // CHARACTER
    let tanjiro = null;
    let baseY = 0;

    const clock = new THREE.Clock();
    const loader = new GLTFLoader();

    loader.load(
    './models/tanjiro_fixed.glb',

    (gltf) => {

        tanjiro = gltf.scene;

        const box = new THREE.Box3().setFromObject(tanjiro);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        console.log('Model dimensions:', size);

        if (size.y <= 0) {
            console.error('Invalid model dimensions!');
            return;
        }

        const scale = 3 / size.y;

        tanjiro.scale.setScalar(scale);

        tanjiro.position.set(
            -center.x * scale,
            -box.min.y * scale,
            -center.z * scale
        );

        scene.add(tanjiro);

        baseY = tanjiro.position.y;

        console.log('SUCCESS: Tanjiro model loaded!');
        console.log('Animations found:', gltf.animations.length);

    },

    (progress) => {
        console.log(
            'Model loading:',
            Math.round((progress.loaded / progress.total) * 100) + '%'
        );
    },

    (error) => {
        console.error('MODEL LOADING FAILED:', error);
    }
);

    // MOUSE FOLLOW
    let targetRotationY = 0;
    let targetRotationX = 0;
    

    // WATER SLASH
    let slashActive = false;
    let slashStart = 0;

    const slashGeometry = new THREE.TorusGeometry(
        1.2,
        0.035,
        8,
        100
    );

    const slashMaterial = new THREE.MeshBasicMaterial({
        color: 0x35cfff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const waterSlash = new THREE.Mesh(
        slashGeometry,
        slashMaterial
    );

    waterSlash.scale.set(0.1, 0.1, 0.1);
    waterSlash.position.set(0, 1.5, 0.5);
    waterSlash.visible = false;

    scene.add(waterSlash);

    // SWORD SLASH CLICK
    renderer.domElement.addEventListener('click', () => {

        if (!tanjiro) return;

        slashActive = true;
        slashStart = clock.getElapsedTime();

        waterSlash.visible = true;
        waterSlash.scale.set(0.1, 0.1, 0.1);
        waterSlash.rotation.z = 0;

    });

    // ANIMATION
    function animate() {

        requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        if (tanjiro) {

            // Horizontal movement
            tanjiro.rotation.y +=
                (targetRotationY - tanjiro.rotation.y) * 0.20;

            // Vertical movement
            tanjiro.rotation.x +=
                (targetRotationX - tanjiro.rotation.x) * 0.20;

            // Idle breathing movement
            tanjiro.position.y =
                baseY + Math.sin(elapsed * 2.5) * 0.050;
        }

        // WATER SLASH ANIMATION
        if (slashActive) {

            const slashElapsed = elapsed - slashStart;

            if (slashElapsed < 0.7) {

                const progress = slashElapsed / 0.7;

                waterSlash.visible = true;

                waterSlash.scale.setScalar(
                    0.1 + progress * 1.5
                );

                waterSlash.rotation.z =
                    progress * Math.PI * 2;

                slashMaterial.opacity =
                    Math.sin(progress * Math.PI) * 0.9;

            } else {

                slashActive = false;
                waterSlash.visible = false;
                slashMaterial.opacity = 0;

            }
        }

        renderer.render(scene, camera);
    }

    animate();

    // RESIZE
    window.addEventListener('resize', () => {

        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    });

}

/* =====================================
   MOUSE TRACKING
===================================== */

const customCursor = document.querySelector('.custom-cursor');

window.addEventListener('mousemove', (event) => {

    const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    const mouseY = (event.clientY / window.innerHeight) * 2 - 1;

    // Character rotation
    // Only applies when the character exists
    // Values are used by the Three.js section above.

    // Custom cursor
    if (customCursor) {

        document.body.classList.add('custom-cursor-active');

        customCursor.style.left = `${event.clientX}px`;
        customCursor.style.top = `${event.clientY}px`;

    }

});

// CURSOR CLICK EFFECT
window.addEventListener('mousedown', () => {

    if (!customCursor) return;

    customCursor.style.filter = 'none';
    customCursor.style.scale = '1';

});

window.addEventListener('mouseup', () => {

    if (!customCursor) return;

    customCursor.style.filter = 'none';
    customCursor.style.scale = '1';

});

/* =====================================
   ELEMENTAL BREATHING TRANSITIONS
===================================== */

const transition = document.getElementById('elemental-transition');

const breathingTechniques = {

    water: {
        title: 'WATER BREATHING',
        form: 'FIRST FORM: WATER SURFACE SLASH',
        dark: '#061b35',
        light: '#55d9ff'
    },

    fire: {
        title: 'FLAME BREATHING',
        form: 'FIRST FORM: UNKNOWING FIRE',
        dark: '#35100b',
        light: '#ff7945'
    },

    thunder: {
        title: 'THUNDER BREATHING',
        form: 'FIRST FORM: THUNDERCLAP AND FLASH',
        dark: '#29200a',
        light: '#ffe45c'
    },

    wind: {
        title: 'WIND BREATHING',
        form: 'FIRST FORM: DUST WHIRLWIND CUTTER',
        dark: '#10291c',
        light: '#83e6a5'
    },

    mist: {
        title: 'MIST BREATHING',
        form: 'FIRST FORM: LOW CLOUDS, DISTANT HAZE',
        dark: '#211633',
        light: '#c4a5ff'
    },

    stone: {
        title: 'STONE BREATHING',
        form: 'STONE STYLE',
        dark: '#30251b',
        light: '#d6b58a'
    },

    sun: {
        title: 'SUN BREATHING',
        form: 'HINOKAMI KAGURA',
        dark: '#38200a',
        light: '#ffd36a'
    }

};

if (transition) {

    document.querySelectorAll('a[data-element]').forEach(link => {

        link.addEventListener('click', (event) => {

            if (
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.metaKey ||
                link.target === '_blank' ||
                link.hasAttribute('download')
            ) {
                return;
            }

            const destination = new URL(link.href);

            if (destination.origin !== window.location.origin) return;

            if (
                destination.pathname === window.location.pathname &&
                destination.hash
            ) {
                return;
            }

            event.preventDefault();

            const element = link.dataset.element;
            const technique = breathingTechniques[element];

            if (!technique) {
                window.location.href = destination.href;
                return;
            }

            // Reset previous animation
            transition.className = '';

            transition.style.setProperty(
                '--transition-dark',
                technique.dark
            );

            transition.style.setProperty(
                '--transition-light',
                technique.light
            );

            // Activate breathing transition
            transition.classList.add('active', element);

            // Display technique title
            const title = transition.querySelector('.elemental-title');

            if (title) {

                title.innerHTML = `
                    ${technique.title}
                    <small>${technique.form}</small>
                `;

            }

            // Prevent multiple navigation calls
            let navigated = false;

            const navigate = () => {

                if (navigated) return;

                navigated = true;
                window.location.href = destination.href;

            };

            transition.addEventListener(
                'animationend',
                navigate,
                { once: true }
            );

            // Fallback
            setTimeout(navigate, 1200);

        });

    });

}

/* =====================================
   UNIVERSAL SAMURAI BREATHING MODE
===================================== */

const breathingToggle = document.getElementById('breathing-toggle');

function setBreathingMode(mode) {
    document.querySelector('.moon-navbar')?.setAttribute('data-mode', mode);

    document.body.dataset.mode = mode;

    const isDay = mode === 'light';
    
    if (breathingToggle) {

        breathingToggle.setAttribute('type', 'button');
        breathingToggle.setAttribute('aria-pressed', String(isDay));

        breathingToggle.setAttribute(
            'aria-label',
            isDay ? 'Switch to night mode' : 'Switch to day mode'
        );

        const icon = breathingToggle.querySelector('.toggle-icon');
        const label = breathingToggle.querySelector('.toggle-label');

        if (icon) {
            icon.textContent = isDay ? '☀' : '☾';
        }

        if (label) {
            label.textContent = isDay ? 'DAY MODE' : 'NIGHT MODE';
        }
    }

    localStorage.setItem('samurai-breathing-mode', mode);
}

const breathingToggle = document.getElementById('breathing-toggle');

function setBreathingMode(mode) {
    const navbar = document.querySelector('.moon-navbar');

    if (!navbar) return;

    navbar.dataset.mode = mode;

    breathingToggle.setAttribute(
        'aria-pressed',
        String(mode === 'light')
    );

    breathingToggle.setAttribute(
        'aria-label',
        mode === 'light'
            ? 'Switch to night mode'
            : 'Switch to day mode'
    );

    localStorage.setItem('samurai-breathing-mode', mode);
}

const savedMode =
    localStorage.getItem('samurai-breathing-mode') || 'dark';

setBreathingMode(savedMode);

breathingToggle?.addEventListener('click', () => {
    const currentMode =
        document.querySelector('.moon-navbar').dataset.mode;

    setBreathingMode(currentMode === 'dark' ? 'light' : 'dark');
});

// Load saved mode
const savedMode =
    localStorage.getItem('samurai-breathing-mode') || 'dark';

setBreathingMode(savedMode);

// Button click
if (breathingToggle) {

    breathingToggle.addEventListener('click', (event) => {

        event.preventDefault();
        event.stopPropagation();

        const newMode =
            document.body.dataset.mode === 'dark' ? 'light' : 'dark';

        setBreathingMode(newMode);

        console.log('Current mode:', newMode);
    });

} else {
    console.warn('Breathing toggle button was not found!');
}

/* =====================================
   CINEMATIC VIDEO INTRO CONTROLLER
===================================== */

const introScreen = document.getElementById('intro-screen');
const introVideo = document.getElementById('intro-video');
const enterButton = document.getElementById('enter-portfolio');
const skipButton = document.getElementById('skip-intro');

if (introScreen) {

    const videoTitle = introScreen.querySelector('.video-intro-title');
    const welcome = introScreen.querySelector('.intro-content');

    let introFinished = false;

    function showWelcome() {

        if (introFinished) return;

        introFinished = true;

        if (introVideo) {
            introVideo.pause();
        }

        if (videoTitle) {
            videoTitle.classList.add('title-hidden');
        }

        if (welcome) {
            welcome.classList.add('show-welcome');
        }
    }

    function enterPortfolio() {

        if (introScreen.classList.contains('intro-hidden')) return;

        if (introVideo) {
            introVideo.pause();
        }

        sessionStorage.setItem('portfolio-intro-seen', 'true');

        introScreen.classList.add('intro-hidden');

        setTimeout(() => {
            introScreen.remove();
        }, 1100);
    }

    // Skip intro video
    if (skipButton) {
        skipButton.addEventListener('click', showWelcome);
    }

    // Enter homepage
    if (enterButton) {
        enterButton.addEventListener('click', enterPortfolio);
    }

    // Video events
    if (introVideo) {

        introVideo.addEventListener('ended', showWelcome);

        introVideo.addEventListener('error', showWelcome);

        // Show welcome if video is unavailable
        if (!introVideo.querySelector('source')?.getAttribute('src')) {
            showWelcome();
        }
    }

    // Skip intro on subsequent visits in this tab
    if (sessionStorage.getItem('portfolio-intro-seen')) {
        introScreen.remove();
    }
}
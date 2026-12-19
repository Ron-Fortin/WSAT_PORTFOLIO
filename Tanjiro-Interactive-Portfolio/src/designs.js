const slides = document.querySelectorAll('.design-slide');

// HOVER INTERACTION
slides.forEach((slide) => {

  slide.addEventListener('mouseenter', () => {

    slides.forEach((item) => {
      item.classList.remove('active');
    });

    slide.classList.add('active');

  });

});

// IMAGE PREVIEW
const preview = document.createElement('div');
preview.className = 'mist-preview';


document.body.appendChild(preview);

const previewImage = preview.querySelector('img');
const previewCaption = preview.querySelector('p');
const closePreview = preview.querySelector('.mist-preview-close');

// OPEN PREVIEW
slides.forEach((slide) => {

  slide.addEventListener('click', () => {

    const image = slide.querySelector('img');
    const title = slide.querySelector('h3');

    previewImage.src = image.src;
    previewImage.alt = image.alt;
    previewCaption.textContent = title.textContent;

    preview.classList.add('active');
    document.body.style.overflow = 'hidden';

  });

});

// CLOSE PREVIEW
function hidePreview() {
  preview.classList.remove('active');
  document.body.style.overflow = '';
}

closePreview.addEventListener('click', hidePreview);

preview.addEventListener('click', (event) => {
  if (event.target === preview) {
    hidePreview();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    hidePreview();
  }
});
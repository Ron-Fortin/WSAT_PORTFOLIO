document.addEventListener('DOMContentLoaded', () => {

  const buttons = document.querySelectorAll('.holo-btn');
  const panels = document.querySelectorAll('.holo-panel');

  buttons.forEach((button) => {

    button.addEventListener('click', () => {

      const target = button.getAttribute('data-panel');

      // Remove active classes
      buttons.forEach((btn) => {
        btn.classList.remove('active');
      });

      panels.forEach((panel) => {
        panel.classList.remove('active');
      });

      // Activate clicked button
      button.classList.add('active');

      // Show selected panel
      const selectedPanel = document.getElementById(target);

      if (selectedPanel) {
        selectedPanel.classList.add('active');
      }

    });

  });

});
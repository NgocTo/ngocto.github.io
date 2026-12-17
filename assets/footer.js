// Show the current year in the footer
function setCopyrightYear() {
  let yearText = document.querySelector('.footer__year');
  if (yearText) {
    yearText.textContent = new Date().getFullYear();
  }
}

setCopyrightYear();

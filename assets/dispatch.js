// Native print dialog also supports Save as PDF; no PDF service required.
const printEdition = document.querySelector('[data-print-edition]');
if (printEdition) {
  printEdition.hidden = false;
  printEdition.addEventListener('click', () => window.print());
}

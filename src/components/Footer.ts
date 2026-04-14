export function mountFooter(targetEl: HTMLElement): void {
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <p class="scripture">
      "So whether you eat or drink or whatever you do, do it all for the glory of God."
      <span class="ref">— 1 Corinthians 10:31</span>
    </p>
  `;
  targetEl.appendChild(footer);
}

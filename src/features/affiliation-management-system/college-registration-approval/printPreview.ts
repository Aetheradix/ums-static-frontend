/**
 * Prints the full content of an element (e.g. a scrollable popup body) by
 * cloning it into a hidden iframe together with the app's stylesheets, so the
 * whole form is printed rather than only the part visible inside the popup.
 */
export function printElement(element: HTMLElement, title: string) {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.className = 'fixed w-0 h-0 border-0 opacity-0 pointer-events-none';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    iframe.remove();
    return;
  }

  const styles = Array.from(
    document.querySelectorAll('style, link[rel="stylesheet"]')
  )
    .map(node => node.outerHTML)
    .join('\n');

  const heading = document.createElement('h1');
  heading.textContent = title;

  doc.open();
  doc.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <base href="${document.baseURI}" />
    <title></title>
    ${styles}
    <style>
      @page { margin: 12mm; }
      html, body { background: #fff !important; height: auto !important; overflow: visible !important; }
      body { padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .print-title { font-size: 18px; font-weight: 700; margin: 0 0 12px; }
      .no-print, button { display: none !important; }
      .p-datatable-wrapper { overflow: visible !important; }
      table { page-break-inside: auto; }
      tr { page-break-inside: avoid; }
    </style>
  </head>
  <body></body>
</html>`);
  doc.close();

  doc.title = title;
  heading.className = 'print-title';
  doc.body.appendChild(doc.importNode(heading, true));
  doc.body.appendChild(doc.importNode(element, true));

  let printed = false;
  const print = () => {
    if (printed) return;
    printed = true;
    win.focus();
    win.print();
    // Give the print dialog time to read the document before cleanup.
    setTimeout(() => iframe.remove(), 1000);
  };

  // Wait for linked stylesheets (production build) before printing.
  const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
  const pending = links.filter(link => !(link as HTMLLinkElement).sheet);
  if (pending.length === 0) {
    setTimeout(print, 150);
    return;
  }
  let remaining = pending.length;
  const done = () => {
    remaining -= 1;
    if (remaining <= 0) print();
  };
  pending.forEach(link => {
    link.addEventListener('load', done);
    link.addEventListener('error', done);
  });
  setTimeout(print, 2000);
}

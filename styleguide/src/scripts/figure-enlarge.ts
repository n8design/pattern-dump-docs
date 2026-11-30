// Enlarge for drawings (atoms/figure): a symbol image in a figure, `![Alt](#stem "Caption")`, is drawn at its column's
// width, and on a narrow screen its text gets too small to read. This offers such a figure an "Enlarge" button that
// opens the drawing at its natural size in a full-screen <dialog>, scrolling both ways, where the reader can pinch.
//
// Per figure, not per breakpoint: the drawing's smallest text times its scale (rendered width / viewBox width) is its
// effective text size. Below 12 px at the default text size (12 px times the root font size over 16, so it follows the
// reader's text size) the figure gets the button; at or above it, none. Re-checked on every resize and rotation
// (ResizeObserver).
//
// atoms/figure.scss reserves the button's row with a container query on the same rule for the kit's drawings (732
// wide, smallest text 12), so the caption doesn't move when this runs. The state this computes, data-enlarge-state on
// the figure, wins over that.
//
// The button is the one accessible trigger, named "Enlarge" and the drawing's title. Tapping the drawing opens the
// dialog too, for a pointer only: the drawing stays an image, not focusable and not a second control.
// The dialog is one, shared, made on first use. It shows the same symbol again with <use href="#img-…">, no copy of the
// drawing. Close, Esc and the back gesture close it; the browser returns the focus to the button. Opening it adds a
// history entry, so a back gesture where the browser has no close request (Safari) closes it too; closing it another
// way takes the entry off again.
//
// Without scripting the figure is as Pattern Dump wrote it.

const BASE_TEXT = 12;
const STATE = "figureEnlarge";
const CLOSE_ICON =
  '<svg class="figure-dialog-close-icon" aria-hidden="true" focusable="false" viewBox="0 0 256 256" fill="currentColor"><path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/></svg>';

type Drawing = { figure: HTMLElement; image: SVGSVGElement; symbol: SVGSymbolElement; title: string; button?: HTMLButtonElement };

// The drawing's title: the value under "Title" in its title block, else (a chart) its first heading-font text.
const titleOf = (symbol: SVGSymbolElement, fallback: string): string => {
  const texts = [...symbol.querySelectorAll("text")];
  const label = texts.findIndex((text) => text.textContent?.trim() === "Title");
  const title = label >= 0 ? texts[label + 1] : texts.find((text) => text.getAttribute("font-family")?.startsWith("Archivo"));
  return title?.textContent?.trim() || fallback;
};

// The smallest font size the drawing sets (Pattern Dump writes the kit's classes as attributes), else the kit's.
const smallestText = (symbol: SVGSymbolElement): number => {
  const sizes = [...symbol.querySelectorAll("[font-size]")].map((el) => parseFloat(el.getAttribute("font-size") ?? "")).filter((size) => size > 0);
  return sizes.length ? Math.min(...sizes) : BASE_TEXT;
};

const needsEnlarge = ({ image, symbol }: Drawing): boolean => {
  const natural = image.viewBox.baseVal.width;
  const rendered = image.getBoundingClientRect().width;
  if (!natural || !rendered) return false;
  const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return smallestText(symbol) * (rendered / natural) < BASE_TEXT * (root / 16);
};

let dialog: HTMLDialogElement | undefined;
let closingFromHistory = false;

const makeDialog = (): HTMLDialogElement => {
  const made = document.createElement("dialog");
  made.className = "figure-dialog";
  made.setAttribute("aria-labelledby", "figure-dialog-title");
  made.innerHTML = `
    <div class="figure-dialog-bar">
      <h2 class="figure-dialog-title" id="figure-dialog-title"></h2>
      <p class="figure-dialog-hint">Rotate or pinch to zoom</p>
      <form class="figure-dialog-form" method="dialog">
        <button class="figure-dialog-close" aria-label="Close" autofocus>${CLOSE_ICON}</button>
      </form>
    </div>
    <div class="figure-dialog-scroll" tabindex="0"></div>`;
  made.addEventListener("close", () => {
    // Closed by the button, Esc or the browser's close request: take the history entry off again.
    if (!closingFromHistory && history.state?.[STATE]) history.back();
    closingFromHistory = false;
  });
  window.addEventListener("popstate", () => {
    if (!made.open) return;
    closingFromHistory = true;
    made.close();
  });
  document.body.append(made);
  return made;
};

const openDrawing = (drawing: Drawing): void => {
  dialog ??= makeDialog();
  const { width, height } = drawing.image.viewBox.baseVal;
  const title = dialog.querySelector<HTMLElement>(".figure-dialog-title");
  const scroll = dialog.querySelector<HTMLElement>(".figure-dialog-scroll");
  if (!title || !scroll) return;
  title.textContent = drawing.title;
  scroll.setAttribute("aria-label", `${drawing.title}, full size`);
  // The same symbol again, at its natural size, named like the inline drawing.
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "figure-dialog-image");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", drawing.image.getAttribute("aria-label") ?? drawing.title);
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#${drawing.symbol.id}`);
  svg.append(use);
  scroll.replaceChildren(svg);
  scroll.scrollTo(0, 0);
  history.pushState({ ...history.state, [STATE]: true }, "");
  dialog.showModal();
};

const update = (drawing: Drawing): void => {
  const on = needsEnlarge(drawing);
  drawing.figure.dataset.enlargeState = on ? "on" : "off";
  if (on && !drawing.button) {
    const row = document.createElement("div");
    row.className = "doc-figure-enlarge";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "doc-figure-enlarge-button";
    button.innerHTML = `Enlarge<span class="visually-hidden">${drawing.title.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}</span>`;
    button.addEventListener("click", () => openDrawing(drawing));
    row.append(button);
    drawing.image.after(row);
    drawing.button = button;
  }
};

const drawings: Drawing[] = [];
for (const figure of document.querySelectorAll<HTMLElement>("figure.doc-figure")) {
  const image = figure.querySelector<SVGSVGElement>(":scope > svg.doc-image");
  const href = image?.querySelector("use")?.getAttribute("href");
  const symbol = href?.startsWith("#") ? document.getElementById(href.slice(1)) : null;
  if (!image || !(symbol instanceof SVGSymbolElement)) continue;
  const drawing: Drawing = { figure, image, symbol, title: titleOf(symbol, image.getAttribute("aria-label") ?? "Drawing") };
  // For a pointer only: the button is the control for the keyboard and assistive tech.
  image.addEventListener("click", () => {
    if (drawing.figure.dataset.enlargeState === "on") openDrawing(drawing);
  });
  drawings.push(drawing);
}

if (drawings.length) {
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const drawing = drawings.find((d) => d.image === entry.target);
      if (drawing) update(drawing);
    }
  });
  for (const drawing of drawings) {
    update(drawing);
    observer.observe(drawing.image);
  }
}

// A module, so its names stay its own (the scripts share one scope for TypeScript otherwise).
export {};

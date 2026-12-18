// A lesson of the app, played on the web the way the app plays it: one block at a time, the camera zooming
// on the painting for each detail, then the quiz. Used by the course preview of /start/ and by /learn/.

export type Spot = { x: number; y: number; zoom?: number; r?: number; title?: string; text?: string };
export type Line = { points: [number, number][]; closed?: boolean; label?: string; text?: string };
export type Block = { type: string; text?: string; title?: string; spots?: Spot[]; lines?: Line[] };
export type Question = { question: string; options: string[]; answer: number; explanation?: string };
export type Fact = { text: string; isTrue: boolean; explanation?: string };
export type LessonData = {
  slug: string; title: string; artist: string; year: string; museum?: string;
  image: { large: string; thumb?: string; width: number; height: number };
  focus?: [number, number];
  lesson: Block[]; quiz?: Question[]; facts?: Fact[];
  credit?: string;
};
export type PlayerOptions = {
  /** Label of the button on the last step. */
  finishLabel?: string;
  /** Plays the quiz and the true or false after the story. */
  quiz?: boolean;
  /** Small label above the title ("Your first guided tour"). */
  pill?: string;
  onFinish?: (result: { right: number; total: number }) => void;
};

const INTERACTIVE = ['tour', 'find', 'lines', 'explore'];
const COLORS = ['#0061ef', '#ffb000', '#00804a', '#d2387a'];

/** The beginning of a lesson and its first interaction, as in the app's onboarding (Artwork.previewLesson). */
export function previewBlocks(lesson: Block[]): Block[] {
  const first = lesson.findIndex((b) => INTERACTIVE.includes(b.type) && (b.spots?.length || b.lines?.length));
  if (first < 0) return lesson.slice(0, 4);
  let end = first;
  for (let i = first + 1; i < lesson.length; i++) {
    if (INTERACTIVE.includes(lesson[i].type)) break;
    end = i;
    if (lesson[i].type === 'key') break;
  }
  return lesson.slice(0, end + 1);
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** A painting that the camera can move over: the image, the lines and the ring move together. */
class Viewer {
  root = el('div', 'ls-view');
  private layer = el('div', 'ls-layer');
  private ring = el('div', 'ls-ring');
  private svg?: SVGSVGElement;
  private ratio: number;

  constructor(private art: LessonData) {
    const { width, height, large } = art.image;
    this.ratio = height / width;
    this.root.style.aspectRatio = `${width} / ${height}`;
    // Tall paintings stay within the screen.
    this.root.style.width = `min(100%, calc(52dvh * ${width / height}))`;
    const img = el('img');
    img.src = large; img.alt = `${art.title}, ${art.artist}`; img.decoding = 'async';
    this.layer.append(img, this.ring);
    this.root.append(this.layer);
    this.ring.hidden = true;
  }

  /** Centres the camera on (x, y) at this zoom, without showing anything past the edges. */
  look(x = 0.5, y = 0.5, zoom = 1) {
    const clamp = (v: number) => Math.min(0, Math.max(1 - zoom, v));
    const tx = clamp(0.5 - x * zoom), ty = clamp(0.5 - y * zoom);
    this.layer.style.transform = `translate(${tx * 100}%, ${ty * 100}%) scale(${zoom})`;
    this.layer.style.setProperty('--z', String(zoom));
  }

  overview() { this.look(); this.ring.hidden = true; }

  spot(s: Spot) {
    const zoom = s.zoom ?? 2.2;
    this.look(s.x, s.y, zoom);
    const r = s.r ?? 0.08;
    Object.assign(this.ring.style, { left: `${(s.x - r) * 100}%`, top: `${s.y * 100}%`, width: `${r * 200}%`, transform: 'translateY(-50%)' });
    this.ring.style.aspectRatio = '1';
    this.ring.hidden = false;
  }

  lines(lines: Line[], upTo: number) {
    if (!this.svg) {
      const ns = 'http://www.w3.org/2000/svg';
      this.svg = document.createElementNS(ns, 'svg');
      this.svg.setAttribute('viewBox', `0 0 1000 ${Math.round(1000 * this.ratio)}`);
      this.svg.setAttribute('preserveAspectRatio', 'none');
      this.svg.setAttribute('class', 'ls-lines');
      lines.forEach((l, i) => {
        const pts = l.points.map(([x, y]) => `${(x * 1000).toFixed(1)},${(y * 1000 * this.ratio).toFixed(1)}`).join(' ');
        const g = document.createElementNS(ns, 'g');
        for (const [stroke, w] of [['#fff', 7], [COLORS[i % 4], 4]] as const) {
          const p = document.createElementNS(ns, l.closed ? 'polygon' : 'polyline');
          p.setAttribute('points', pts);
          p.setAttribute('fill', 'none');
          p.setAttribute('stroke', stroke);
          p.setAttribute('stroke-width', String(w));
          p.setAttribute('stroke-linecap', 'round');
          p.setAttribute('stroke-linejoin', 'round');
          p.setAttribute('vector-effect', 'non-scaling-stroke');
          g.append(p);
        }
        this.svg!.append(g);
      });
      this.layer.append(this.svg);
    }
    [...this.svg.children].forEach((g, i) => g.classList.toggle('on', i <= upTo));
  }

  onTap(handler: (x: number, y: number) => void) {
    this.root.classList.add('tappable');
    this.root.addEventListener('click', (e) => {
      const box = this.root.getBoundingClientRect();
      handler((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
    });
  }
}

/**
 * Plays a lesson inside `root`. One main button drives everything, as the app's "Continue":
 * it shows the next paragraph, or the next detail of a tour, or checks a quiz answer.
 */
export function playLesson(root: HTMLElement, art: LessonData, blocks: Block[], options: PlayerOptions = {}) {
  root.innerHTML = '';
  root.classList.add('ls');
  const head = el('header', 'ls-head');
  if (options.pill) head.append(el('p', 'ls-pill', options.pill));
  const cover = el('img', 'ls-cover');
  cover.src = art.image.large; cover.alt = ''; cover.decoding = 'async';
  if (art.focus) cover.style.objectPosition = `${art.focus[0] * 100}% ${art.focus[1] * 100}%`;
  head.append(cover, el('h2', 'ls-title', art.title), el('p', 'ls-meta', [art.artist, art.year].filter(Boolean).join(' · ')));
  const feed = el('div', 'ls-feed');
  const bar = el('div', 'ls-bar');
  const progress = el('div', 'ls-progress');
  const fill = el('i');
  progress.append(fill);
  const button = el('button', 'bp', 'Continue');
  button.type = 'button';
  bar.append(progress, button);
  root.append(head, feed, bar);

  const questions = options.quiz ? art.quiz ?? [] : [];
  const facts = options.quiz ? art.facts ?? [] : [];
  // Every press of the button runs the next of these.
  const queue: (() => void)[] = [];
  let right = 0;
  let total = 0;
  let blocked = false;

  const reveal = (node: HTMLElement) => {
    feed.append(node);
    node.classList.add('ls-in');
    requestAnimationFrame(() => node.scrollIntoView({ behavior: 'smooth', block: node.offsetHeight > innerHeight * 0.6 ? 'start' : 'center' }));
  };

  const textBlock = (b: Block) => {
    if (b.type === 'fact' || b.type === 'key') {
      const box = el('aside', `ls-box ${b.type}`);
      box.append(el('b', '', b.type === 'fact' ? 'Did you know?' : 'Key takeaway'), el('p', '', b.text));
      return box;
    }
    return el('p', 'ls-text', b.text);
  };

  for (const b of blocks) {
    if ((b.type === 'tour' || b.type === 'explore') && b.spots?.length) {
      const spots = b.spots;
      let card!: HTMLElement, viewer!: Viewer, cap!: HTMLElement;
      queue.push(() => {
        card = el('section', 'ls-card');
        viewer = new Viewer(art);
        cap = el('div', 'ls-cap');
        card.append(el('p', 'ls-kicker', b.type === 'tour' ? 'Look closer' : 'Explore'));
        if (b.title) card.append(el('h3', '', b.title));
        if (b.text) card.append(el('p', 'ls-sub', b.text));
        card.append(viewer.root, cap);
        viewer.overview();
        reveal(card);
      });
      spots.forEach((s, i) => queue.push(() => {
        viewer.spot(s);
        cap.innerHTML = '';
        cap.append(el('span', 'ls-count', `${i + 1} / ${spots.length}`), el('b', '', s.title ?? ''), el('p', '', s.text ?? ''));
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }));
      queue.push(() => { viewer.overview(); cap.classList.add('done'); });
    } else if (b.type === 'find' && b.spots?.length) {
      const s = b.spots[0];
      queue.push(() => {
        const card = el('section', 'ls-card');
        const viewer = new Viewer(art);
        const cap = el('div', 'ls-cap');
        card.append(el('p', 'ls-kicker', 'Find it'), el('h3', '', b.text ?? 'Find the detail'), viewer.root, cap);
        cap.append(el('p', 'ls-hint', 'Tap the painting where you think it is.'));
        viewer.overview();
        reveal(card);
        let found = false;
        const giveAnswer = () => show(null);
        const show = (hit: boolean | null) => {
          if (found) return;
          found = true;
          const k = queue.indexOf(giveAnswer);
          if (k >= 0) queue.splice(k, 1);
          viewer.spot(s);
          cap.innerHTML = '';
          if (hit !== null) cap.append(el('span', `ls-verdict ${hit ? 'right' : 'wrong'}`, hit ? 'Found it!' : 'Here it is'));
          cap.append(el('b', '', s.title ?? ''), el('p', '', s.text ?? ''));
          blocked = false;
          button.textContent = 'Continue';
          update();
        };
        viewer.onTap((x, y) => {
          const r = Math.max(s.r ?? 0.08, 0.06) * 1.6;
          show(Math.hypot(x - s.x, (y - s.y) * (art.image.height / art.image.width)) <= r);
        });
        // The button gives the answer.
        blocked = true;
        button.textContent = 'Show me';
        queue.unshift(giveAnswer);
      });
    } else if (b.type === 'lines' && b.lines?.length) {
      const lines = b.lines;
      let viewer!: Viewer, legend!: HTMLOListElement;
      queue.push(() => {
        const card = el('section', 'ls-card');
        viewer = new Viewer(art);
        legend = el('ol', 'ls-legend');
        card.append(el('p', 'ls-kicker', 'Lines of the composition'));
        if (b.text) card.append(el('h3', '', b.text));
        card.append(viewer.root, legend);
        viewer.overview();
        reveal(card);
      });
      lines.forEach((l, i) => queue.push(() => {
        viewer.lines(lines, i);
        const li = el('li');
        const sw = el('span', 'sw');
        sw.style.background = COLORS[i % 4];
        const t = el('span');
        t.append(el('strong', '', `${l.label ?? ''}. `), document.createTextNode(l.text ?? ''));
        li.append(sw, t);
        legend.append(li);
        li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }));
    } else if (b.text) {
      queue.push(() => reveal(textBlock(b)));
    }
  }

  const choice = (title: string, options: string[], answer: number, explanation: string | undefined, kicker: string) => {
    queue.push(() => {
      const card = el('section', 'ls-card ls-q');
      card.append(el('p', 'ls-kicker', kicker), el('h3', '', title));
      const list = el('div', 'choices');
      const why = el('p', 'ls-why');
      why.hidden = true;
      options.forEach((o, i) => {
        const b = el('button', '', o);
        b.type = 'button';
        b.addEventListener('click', () => {
          if (!blocked) return;
          total++;
          if (i === answer) right++;
          [...list.children].forEach((c, n) => {
            c.classList.toggle('right', n === answer);
            c.classList.toggle('wrong', n === i && i !== answer);
          });
          if (explanation) { why.textContent = explanation; why.hidden = false; }
          blocked = false;
          button.disabled = false;
          button.textContent = 'Continue';
          update();
          why.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        list.append(b);
      });
      card.append(list, why);
      reveal(card);
      blocked = true;
      button.disabled = true;
      button.textContent = 'Pick an answer';
    });
  };
  if (questions.length) queue.push(() => reveal(el('h3', 'ls-part', 'Test yourself')));
  questions.forEach((q, i) => choice(q.question, q.options, q.answer, q.explanation, `Question ${i + 1} of ${questions.length}`));
  facts.forEach((f) => choice(f.text, ['True', 'False'], f.isTrue ? 0 : 1, f.explanation, 'True or false?'));

  const steps = queue.length;
  const update = () => {
    fill.style.width = `${Math.round(((steps - queue.length) / Math.max(1, steps)) * 100)}%`;
    if (!queue.length && !blocked) button.textContent = options.finishLabel ?? 'Finish the lesson';
  };
  const advance = () => {
    if (button.disabled) return;
    const step = queue.shift();
    if (step) { step(); update(); return; }
    if (blocked) return;
    if (total) {
      const end = el('section', 'ls-card ls-end');
      end.append(el('p', 'ls-score', `${right} / ${total}`), el('h3', '', right === total ? 'Perfect!' : right >= total / 2 ? 'Well done' : 'Good start'),
        el('p', 'ls-sub', 'The questions come back in the app over the next days, so they stay with you.'));
      if (!root.querySelector('.ls-end')) { reveal(end); button.textContent = options.finishLabel ?? 'Finish the lesson'; return; }
    }
    options.onFinish?.({ right, total });
  };
  button.addEventListener('click', advance);
  // The first paragraph is there from the start.
  advance();
  return { advance };
}

const PX_WALL = 512;
const PX_GRID = 8;
const GRID_WALL = PX_WALL / PX_GRID;

// Parse brick code

function* lex(str) {
  const re = /(H|h)|(s|S)|(\s+)|(-?\d+)|(.)/y;

  let match;
  while ((match = re.exec(str))) {
    const [_, h, s, __, offset, error] = match;
    if (h) yield { tag: "header", width: 2 };
    if (s) yield { tag: "stretcher", width: 4 };
    if (offset) yield { tag: "offset", value: Number(offset) };
    if (error) throw new Error(`Unknown character: ${error}`);
  }
}

class Parser {
  constructor(tokens) {
    this._tokens = tokens;
    this._index = 0;
  }

  static parseStr(str) {
    const parser = new Parser([...lex(str)]);
    return parser._parseProgram();
  }

  _parseProgram() {
    const courses = [];
    while (true) {
      const course = this._parseCourse();
      if (!course) break;
      courses.push(course);
    }
    this._parseEnd();
    return courses;
  }

  _parseCourse() {
    const bricks = [];
    while (true) {
      const brick = this._parseBrick();
      if (!brick) break;
      bricks.push(brick);
    }

    if (bricks.length === 0) return null;
    const offset = this._parseOffset();
    return { tag: "course", bricks, offset };
  }

  _parseBrick() {
    const tok = this._peek();
    switch (tok.tag) {
      case "header":
      case "stretcher":
        this._next();
        return tok;
      default:
        return null;
    }
  }

  _parseOffset() {
    const tok = this._peek();
    if (tok.tag !== "offset") throw new Error("Expected offset");
    this._next();
    return tok.value;
  }

  _parseEnd() {
    if (this._peek().tag !== "end") {
      throw new Error("Expected end of input");
    }
  }

  _peek() {
    return this._tokens[this._index] ?? { tag: "end" };
  }

  _next() {
    this._index += 1;
  }
}

// generate SVG

function renderBrick(brick, offset, row) {
  return `<rect 
    class="brick brick--${brick.tag}" 
    x=${offset * PX_GRID} 
    y=${row * PX_GRID * 2} 
    width=${PX_GRID * brick.width}
    height=${PX_GRID * 2} />`;
}

function renderCourse(bricks, initOffset, row) {
  const out = [];
  // fill left
  let offset = initOffset;
  for (const brick of cycle(bricks.slice().reverse())) {
    offset -= brick.width;
    out.push(renderBrick(brick, offset, row));
    if (offset < 0) break;
  }
  // fill right
  offset = initOffset;
  for (const brick of cycle(bricks)) {
    out.push(renderBrick(brick, offset, row));
    offset += brick.width;
    if (offset > GRID_WALL) break;
  }

  return out.join("");
}

function renderWall(courses) {
  const out = [];
  let offset = 0;
  for (let row = 0; row < GRID_WALL * 2; row++) {
    const course = courses[row % courses.length];
    out.push(renderCourse(course.bricks, offset, row));
    // TODO: handle offset > wall size
    offset += course.offset;
  }

  return out.join("");
}

function* cycle(iter) {
  while (true) {
    for (const item of iter) yield item;
  }
}

// UI plumbing
const bricksSvg = document.getElementById("bricks");
const codeTextarea = document.getElementById("code");
const presetsSelect = document.getElementById("presets");

const QUERY_PARAM = "pattern";
const DEFAULT_PATTERN = "S2";

function render() {
  const str = codeTextarea.value;
  try {
    const courses = Parser.parseStr(str);
    codeTextarea.classList.remove("code--invalid");
    bricksSvg.innerHTML = renderWall(courses);
    const url = new URL(window.location.href);
    url.searchParams.set(QUERY_PARAM, str);
    window.history.replaceState(null, "", url.toString());
  } catch (e) {
    codeTextarea.classList.add("code--invalid");
  }
}

codeTextarea.addEventListener("keyup", (e) => {
  render();
});

presetsSelect.addEventListener("change", (e) => {
  if (!e.target.value) return;
  codeTextarea.value = e.target.value;
  render();
});

function init() {
  const params = new Map(new URLSearchParams(window.location.search));
  codeTextarea.value = params.get(QUERY_PARAM) ?? DEFAULT_PATTERN;
  render();
}

init();

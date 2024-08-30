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
  _tokens = [];
  _index = 0;

  parse(str) {
    this._tokens = [...lex(str)];
    this._index = 0;

    return this._parseProgram();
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

const PX_WALL = 512;
const PX_GRID = 16;
const GRID_WALL = PX_WALL / PX_GRID;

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
  let offset = 0;
  for (const row = 0; row < GRID_WALL * 2; row++) {
    const course = courses[row % courses.length];
    
  }
}

function * cycle(iter) {
  while (true) {
    for (const item of iter) yield item;
  }
}

function* lex(str) {
  const re = /(H|h)|(s|S)|(\s+)|(-?\d+)|(.)/y;

  let match;
  while ((match = re.exec(str))) {
    const [_, h, s, __, offset, error] = match;
    if (h) yield { tag: "h" };
    if (s) yield { tag: "s" };
    if (offset) yield { tag: "offset", value: Number(offset) };
    if (error) throw new Error(`Unknown character: ${error}`);
  }
}

class Parser {
  _tokens = [];
  _index = 0;
  
  parse(tokens) {
    this._tokens = tokens;
    this._index = 0;
    
    return this._parseProgram();
  }
  
  _parseProgram() {
    const courses = [];
    while (true) {
      const course = this._parseCourse();
      if (!course) return courses;
      courses.push(course);
    }
  }
  
  _parseCourse() {
    const first = 
    if (!this._peek()) return null;
  }
  
  _peek() {
    return this._tokens[this._index];
  }
  
  _next() {
     this._index += 1; 
  }
}

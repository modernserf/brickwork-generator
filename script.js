function * lex (str) {
  const re = /(H|h)|(s|S)|(\s+)|(-?\d+)|(.)/y;
  
  let match;
  while (match = re.exec(str)) {
    const [_,h,s,__,offset,error] = match;
    if (h) yield {tag: "h"};
    if (s) yield {tag: "s"};
    if (offset) yield {tag: "offset", value: Number(offset)};
    if (error) yield {tag: "error", value: error};
  }
}


// Temporary compatibility shim for typedoc@0.28.20 with minimatch@11.x.
// typedoc's glob() calls the removed private Minimatch.prototype.matchOne()
// method during directory traversal (see TypeStrong/typedoc#3150 and #3177).
// Remove this shim once typedoc releases native minimatch v11 support.
import { Minimatch } from "minimatch";

if (typeof Minimatch.prototype.matchOne !== "function") {
  const matcherCache = new WeakMap();

  Minimatch.prototype.matchOne = function matchOne(file, _pattern, partial) {
    const key = partial ? 1 : 0;
    let byPartial = matcherCache.get(this);
    if (!byPartial) {
      byPartial = new Map();
      matcherCache.set(this, byPartial);
    }

    let matcher = byPartial.get(key);
    if (!matcher) {
      matcher = new Minimatch(this.pattern, {
        ...this.options,
        partial: Boolean(partial),
        flipNegate: true,
      });
      byPartial.set(key, matcher);
    }

    const target = Array.isArray(file) ? file.join("/") : file;
    return matcher.match(target);
  };
}

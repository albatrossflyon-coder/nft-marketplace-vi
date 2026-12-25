// react-router-dom 7's build needs TextEncoder/TextDecoder under jest/jsdom.
if (typeof global.TextEncoder === "undefined") {
  const util = require("util");
  global.TextEncoder = util.TextEncoder;
  global.TextDecoder = util.TextDecoder;
}

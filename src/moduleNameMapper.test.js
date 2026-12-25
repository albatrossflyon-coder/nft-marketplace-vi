// Proof for CARD 1628: a moduleNameMapper pattern with a wildcard must
// substitute the captured path ("$1"). Without it, a deep import resolves to
// a literal, non-existent file such as react-router-dom/dist/.js.
const { jest: jestConfig } = require("../package.json");

const moduleNameMapper = (jestConfig && jestConfig.moduleNameMapper) || {};

test("moduleNameMapper wildcard patterns substitute the captured path", () => {
  const wildcardMappings = Object.entries(moduleNameMapper).filter(
    ([pattern]) => pattern.includes(".*")
  );

  const withoutSubstitution = wildcardMappings
    .filter(([, target]) => !target.includes("$1"))
    .map(([pattern, target]) => `${pattern} -> ${target}`);

  expect(withoutSubstitution).toEqual([]);
});

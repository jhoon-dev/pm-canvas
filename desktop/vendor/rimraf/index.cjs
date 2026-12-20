const { rm, rmSync } = require('node:fs');

// temp calls the rimraf 2 methods with concrete paths and a Windows retry limit.
function rimraf(path, { maxBusyTries = 3 }, callback) {
  rm(path, { recursive: true, force: true, maxRetries: maxBusyTries }, callback);
}

rimraf.sync = function rimrafSync(path, { maxBusyTries = 3 }) {
  rmSync(path, { recursive: true, force: true, maxRetries: maxBusyTries });
};

module.exports = rimraf;

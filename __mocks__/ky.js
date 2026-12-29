// Jest 24 cannot load ES modules. test/http.test.js covers the real ky.
module.exports = { default: jest.fn() };

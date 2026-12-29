const LanguageToolClient = require('../lib/index');

describe('LanguageToolClient:', () => {
  it('should have required functionality', () => {
    const dummyClient = new LanguageToolClient({ endpoint: 'https://example.com' });
    expect(dummyClient).toMatchSnapshot();
  });

  it('should be equal to function', () => {
    const dummyClient = new LanguageToolClient({ endpoint: 'https://example.com' });
    expect(dummyClient.languages).toMatchSnapshot();
  });

  it('should be equal to function', () => {
    const dummyClient = new LanguageToolClient({ endpoint: 'https://example.com' });
    expect(dummyClient.check).toMatchSnapshot();
  });

  it('Should throw error with missing options', () => {
    expect(() => new LanguageToolClient()).toThrowErrorMatchingSnapshot();
  });

  [
    ['options', 'options is not an object'],
    [{}, 'missing endpoint'],
    [{ endpoint: 1 }, 'endpoint is not string'],
    [{ endpoint: 'example.com' }, 'endpoint is not valid url'],
    [{ endpoint: 'ftp://example.com' }, 'endpoint is not valid url'],
  ].forEach(([options, message]) => {
    it(`Should throw "${message}" for ${JSON.stringify(options)}`, () => {
      expect(() => new LanguageToolClient(options)).toThrow(message);
    });
  });
});

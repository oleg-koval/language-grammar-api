node.js grammar / language tool api
===================================

[![codecov](https://codecov.io/gh/oleg-koval/language-grammar-api/branch/master/graph/badge.svg)](https://codecov.io/gh/oleg-koval/language-grammar-api) [![CircleCI](https://circleci.com/gh/oleg-koval/language-grammar-api/tree/master.svg?style=svg)](https://circleci.com/gh/oleg-koval/language-grammar-api/tree/master) [![Greenkeeper badge](https://badges.greenkeeper.io/oleg-koval/language-grammar-api.svg)](https://greenkeeper.io/)

# About

API wrapper for https://languagetool.org/ service (LanguageTool HTTP JSON API)

# Install

```sh
npm i -S language-grammar-api
```

Needs Node.js 22.13 or newer.

# Usage

1. Create client
```js
const LanguageToolApi = require('language-grammar-api');

const options = {
  endpoint: 'https://languagetool.org/api/v2'
};

const languageToolClient = new LanguageToolApi(options);
```

2. Get list of supported languages:
```js
const languages = await languageToolClient.languages();
```

3. Check your text for specific language:
```js
const check = await languageToolClient.check({
  text: 'Amazing text to check', // required
  language: 'en-US' // required (you can use .languages call to get language)
});
```

4. Handle failures. `check` also resolves for statuses 400 and 500, with LanguageTool's error text. Any other unexpected status rejects with an `UnexpectedStatusCodeError`, and a failed connection rejects with ky's `NetworkError`.

There is no time limit and no retry.

# Upgrading from 1.x

Version 2 uses [ky](https://github.com/sindresorhus/ky) instead of trembita. `languages()`, `check()` and `request()` return the same results as before. These things changed:

- Node.js 22.13 or newer is required.
- `client.client`, `client.raw`, `client.log` and the `log` option are gone.
- `request()` accepts only `url`, `method`, `qs`, `headers` and `expectedCodes`.
- Invalid options throw a `LanguageToolError` instead of a `TrembitaError`. The messages are the same.
- Connection errors are ky's `NetworkError`. The system error code is no longer directly on the error.
- Methods return native promises instead of Bluebird ones.
- Local endpoints such as `http://localhost:8081/v2` are now accepted.

More details about api: http://wiki.languagetool.org/public-http-api



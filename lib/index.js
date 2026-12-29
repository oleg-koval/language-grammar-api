const { default: ky } = require('ky');
const { LanguageToolError, UnexpectedStatusCodeError } = require('./errors');

const isHttpUrl = value => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch (error) {
    return false;
  }
};

const validateOptions = options => {
  if (!options) throw new LanguageToolError('missing options');
  if (typeof options !== 'object') throw new LanguageToolError('options is not an object');
  if (!options.endpoint) throw new LanguageToolError('missing endpoint');
  if (typeof options.endpoint !== 'string') throw new LanguageToolError('endpoint is not string');
  if (!isHttpUrl(options.endpoint)) throw new LanguageToolError('endpoint is not valid url');
};

const parseBody = text => {
  if (text === '') return undefined;
  try {
    return JSON.parse(text);
  } catch (error) {
    // LanguageTool describes its 400 and 500 errors in plain text.
    return text;
  }
};

/** Class representing a LanguageToolClient. */
const LanguageToolClient = class LanguageToolClient {
  /**
   * Create a client.
   * @param {object} options
   * @param {string} options.endpoint - LanguageTool api v2 url
   */
  constructor(options) {
    validateOptions(options);
    this.endpoint = options.endpoint;

    /**
     * Get a list of supported languages.
     * @return {array} All supported languages
     */
    this.languages = () => {
      return this.request({
        url: '/languages',
        expectedCodes: [200],
        headers: {
          Accept: 'application/json',
        },
      });
    };

    /**
     * The main feature - check a text with LanguageTool for possible style and grammar issues.
     * @param {object} Object with query string params
     * @param queryStringParams.text {string} Text to check
     * @param queryStringParams.language {string} Language in `en-US` locale format
     * @returns {object} Validation results
     */
    this.check = queryStringParams => {
      return this.request({
        url: '/check',
        method: 'POST',
        expectedCodes: [200, 400, 500],
        qs: queryStringParams,
        headers: {
          Accept: 'application/json',
        },
      });
    };
  }

  /**
   * Call any other LanguageTool path.
   * @param {object} options
   * @param {string} options.url - Path below the endpoint
   * @param {string} [options.method]
   * @param {object} [options.qs] - Query string params, undefined values are left out
   * @param {object} [options.headers]
   * @param {number[]} [options.expectedCodes] - Any other status rejects
   * @returns {Promise<*>} Parsed JSON, or the text when the body is not JSON
   */
  async request(options) {
    const { url, method = 'GET', qs = {}, headers, expectedCodes = [200, 201] } = options;
    const params = Object.entries(qs).filter(([, value]) => value !== undefined);

    const response = await ky(`${this.endpoint.replace(/\/$/, '')}/${url.replace(/^\//, '')}`, {
      method,
      headers,
      searchParams: new URLSearchParams(params),
      // Following a redirect would turn a POST into a GET.
      redirect: method === 'GET' ? 'follow' : 'manual',
      throwHttpErrors: false,
      retry: 0,
      timeout: false,
    });
    const body = parseBody(await response.text());

    if (!expectedCodes.includes(response.status)) {
      throw new UnexpectedStatusCodeError({
        options: Object.assign({}, options, { endpoint: this.endpoint }),
        statusCode: response.status,
        body,
      });
    }
    return body;
  }
};

module.exports = LanguageToolClient;

class LanguageToolError extends Error {
  get name() {
    return this.constructor.name;
  }
}

class UnexpectedStatusCodeError extends LanguageToolError {
  constructor({ options, statusCode, body }) {
    super(`Unexpected status code: ${statusCode}, Body: ${body}, Options: ${JSON.stringify(options)}`);
  }
}

module.exports = { LanguageToolError, UnexpectedStatusCodeError };

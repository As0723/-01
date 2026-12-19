const { AlipaySdk } = require('alipay-sdk');

function required(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    const error = new Error(`Missing server environment variable: ${name}`);
    error.code = 'CONFIG_MISSING';
    throw error;
  }
  return value.replace(/\\n/g, '\n').trim();
}

function getAlipayClient() {
  const appId = required('ALIPAY_APP_ID');
  const privateKey = required('ALIPAY_PRIVATE_KEY');
  const alipayPublicKey = required('ALIPAY_PUBLIC_KEY');

  const pemType = privateKey.includes('-----BEGIN RSA PRIVATE KEY-----')
    ? 'PKCS1'
    : privateKey.includes('-----BEGIN PRIVATE KEY-----')
      ? 'PKCS8'
      : (process.env.ALIPAY_KEY_TYPE || 'PKCS8');

  // Log format metadata only; never log key material.
  console.info('Alipay private-key format check:', {
    pemHeader: privateKey.match(/-----BEGIN ([^-]+)-----/)?.[1] || 'missing',
    length: privateKey.length,
    lineBreaks: (privateKey.match(/\n/g) || []).length,
    escapedLineBreaks: privateKey.includes('\\n'),
    selectedKeyType: pemType
  });

  return new AlipaySdk({
    appId,
    privateKey,
    alipayPublicKey,
    signType: 'RSA2',
    keyType: pemType,
    endpoint: 'https://openapi.alipay.com',
    timeout: 10000
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

module.exports = { getAlipayClient, required, sendJson };

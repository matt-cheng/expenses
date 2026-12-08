// ============================================================
// PLAID LINK SETUP — Google Apps Script Web App
//
// SETUP:
// 1. Paste this into a NEW Apps Script project (plus its 'index' HTML file)
// 2. Project Settings (⚙️) → Script properties → add:
//      PLAID_CLIENT_ID   your Plaid client_id
//      PLAID_SECRET      your Plaid production secret
//      PLAID_ENV         production   (optional)
// 3. Deploy as Web App → Execute as: Me → Who has access: Only myself
// 4. Open the web app URL in Chrome (signed in to your Google account)
//    to connect your banks
// 5. When you have your access tokens, archive this deployment
//    (Deploy → Manage deployments → Archive). It is a one-time tool.
// ============================================================

function getLinkConfig() {
  var p = PropertiesService.getScriptProperties();
  var config = {
    clientId: p.getProperty('PLAID_CLIENT_ID'),
    secret:   p.getProperty('PLAID_SECRET'),
    env:      p.getProperty('PLAID_ENV') || 'production'
  };
  if (!config.clientId || !config.secret) {
    throw new Error('Set PLAID_CLIENT_ID and PLAID_SECRET in Script properties first.');
  }
  return config;
}

function doGet(e) {
  // Default framing setting: the page can't be embedded in another site.
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Connect Bank Accounts');
}

function serverCreateLinkToken() {
  var config = getLinkConfig();
  var url = 'https://' + config.env + '.plaid.com/link/token/create';
  var payload = JSON.stringify({
    client_id: config.clientId,
    secret: config.secret,
    client_name: 'My Expense Tracker',
    country_codes: ['US'],
    language: 'en',
    user: { client_user_id: 'expense-tracker-user' },
    products: ['transactions']
  });
  var response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: payload,
    muteHttpExceptions: true
  });
  return response.getContentText();
}

function serverExchangeToken(publicToken) {
  var config = getLinkConfig();
  var url = 'https://' + config.env + '.plaid.com/item/public_token/exchange';
  var payload = JSON.stringify({
    client_id: config.clientId,
    secret: config.secret,
    public_token: publicToken
  });
  var response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: payload,
    muteHttpExceptions: true
  });
  return response.getContentText();
}

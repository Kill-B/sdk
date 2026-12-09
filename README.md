# KillB SDK

Welcome to the KillB SDK! This is an open-source project designed to facilitate and decrease the integration time with the KillB API. KillB is a fintech that provides ramp infrastructure and savings account services.

## Installation

This project uses npm for package management. To install the project:

```bash
npm install @killb/sdk
```

## Quickstart

Here's a quick guide on how to use the SDK:

```typescript
import { Client, Config } from './src/client';

const config: Config = {
  testEnv: true, // Optional. Default is false.
  credentials: {
    email: 'your-email',
    password: 'your-password',
  }
};

const client = new Client(config);

const users = await client.users.create({ ... });
const accounts = client.accounts;
// etc.
```

## API Overview

This project provides the following services:  
**Users**: Provides access to user-related operations.
**Accounts**: Provides access to account-related operations.
**Quotation**: Provides access to quotation-related operations.
**Ramps**: Provides access to ramp-related operations.
**Webhook**: Provides access to webhook-related operations.
**Savings**: Provides access to savings-related operations.
**Customer**: Balances, liquidities and pre-fund accounts.
**Payout**: Payouts and payout batches.
**Payins**: Provides access to payin-related operations.
**Conversions**: Provides access to conversion-related operations.
**ChannelingOperationTypes**: Lists the channeling operation types a conversion can use.
**Faker**: Simulates a ramp's cash-in and cash-out, in the sandbox only.
Each service is instantiated with the same configuration object, which is passed to the Client constructor.

## Examples

All values below are fictitious.

### Accounts

```typescript
const page = await client.accounts.list({ userId: '1f0c6a4e-b2d3-4e5f-a6b7-c8d9eafbfc1d', type: 'PSE' });
await client.accounts.delete('7a2d9c1e-c3d4-4f5a-b6c7-d8e9fa0b1c2d');
```

### Payins

Create calls for payins, payouts, payout batches and conversions accept an optional idempotency key, sent as the `Idempotency-Key` header. Retrying with the same key doesn't create a second operation.

```typescript
const payin = await client.payins.create({ ... }, { idempotencyKey: 'order-1001' });
const payins = await client.payins.list({ page: 1, limit: 20 });
const same = await client.payins.getById(payin.id);
```

### Payouts

```typescript
const payout = await client.payout.create({ ... }, { idempotencyKey: 'payout-1001' });
const batch = await client.payout.createBatch({ ... }, { idempotencyKey: 'batch-1001' });
```

### Conversions

```typescript
import { createReadStream } from 'fs';

const types = await client.channelingOperationTypes.list();
const conversion = await client.conversions.create({ ... }, { idempotencyKey: 'conversion-1001' });
const conversions = await client.conversions.list({ status: 'COMPLETED' });
await client.conversions.uploadDocument(conversion.id, {
  documentType: 'INVOICE',
  file: createReadStream('./invoice.pdf'),
});
```

### Quotations and ramps

```typescript
const quotation = await client.quotation.update('3b9e2f7a-d4e5-4a6b-c7d8-e9fa0b1c2d3e', {
  fromAmount: 100,
  toAmount: 400000,
});
const ramp = await client.ramps.update('5c4a8b2d-e5f6-4b7c-d8e9-fa0b1c2d3e4f', {
  accounts: [{ id: '7a2d9c1e-c3d4-4f5a-b6c7-d8e9fa0b1c2d', amount: 100 }],
});
await client.ramps.uploadDocument(ramp.id, {
  documentType: 'INVOICE',
  file: Buffer.from('...'),
  filename: 'invoice.pdf',
});
```

### Documents

`uploadDocument`, `users.uploadPersonDocument` and `users.uploadCompanyDocument` take a `Buffer`, a `Blob` or a `ReadStream`, and an optional filename (`filename`, or `frontFilename` and `backFilename`). Without one, a `ReadStream` keeps its file's name and the others are sent as `document`. An unsupported input or a file that can't be read throws a `TypeError` before any request.

```typescript
await client.users.uploadPersonDocument({
  userId: '1f0c6a4e-b2d3-4e5f-a6b7-c8d9eafbfc1d',
  documentType: 'PASSPORT',
  frontDocument: createReadStream('./passport-front.jpg'),
  backDocument: Buffer.from('...'),
  backFilename: 'passport-back.jpg',
});
```

### Customer

```typescript
const liquidities = await client.customer.getLiquidities();
const preFund = await client.customer.createPreFundAccount({ currency: 'USDT', network: 'POLYGON' });
```

### Sandbox simulations

`client.faker` works only with `testEnv: true`. On a production client it throws a `KillBError` with `errorCode` `SANDBOX_ONLY` and sends no request.

```typescript
await client.faker.cashIn({ rampId: ramp.id });
await client.faker.cashOut({ rampId: ramp.id });
```

### Logout

```typescript
await client.logout();
```

- The access token is shared by every `Client` in the process, whatever its credentials or `testEnv`: use one set of credentials and one environment per process. `logout()` logs every `Client` out, and the next call logs in again.
- The API revokes the user's session on logout: other processes or clients using the same credentials get 401 until they log in again.
- The token is dropped even when the API answers with an error or doesn't answer; the error still reaches you. Without a valid token, `logout()` sends no request.

### Errors

Every API error is thrown as a `KillBError` with `status` (HTTP status) and `errorCode` (for example `RAMP.0001`).

## Verifying webhooks

Every webhook carries an `X-KillB-Signature` header (`t=<unix seconds>,v1=<HMAC-SHA256>`). Verify it against the raw body, exactly as received, with the webhook secret set in `credentials.webhookSecret`:

```typescript
import express from 'express';

app.post('/webhooks/killb', express.raw({ type: 'application/json' }), (req, res) => {
  if (!client.webhook.verifySignature(req.body, req.headers)) {
    return res.status(401).send('Invalid signature');
  }
  const event = JSON.parse(req.body.toString('utf8'));
  // handle the event, skipping ids you have already processed
  res.sendStatus(200);
});
```

Signatures older than 5 minutes are rejected; pass `{ toleranceSeconds }` as the third argument to change it. `validateEvent`, which checks the legacy `x-signature-sha256` header, is deprecated.

## API Reference

Feel free to take a look at our API docs. You can find them [here](https://killbapi.stoplight.io/docs/killb-v2).

## Contributing

Contributions are welcome.

## License

This project is open source and available under the [MIT](LICENSE) License

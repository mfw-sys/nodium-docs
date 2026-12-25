# Webhook Security (HMAC-SHA256)

When you configure a **Webhook Secret** on a notification channel in **nodium**, every outgoing HTTP POST request is signed with an **HMAC-SHA256** digest so your receiver can verify authenticity and prevent spoofed alerts.

## Request Headers & Signature Format

nodium sends the raw JSON body along with the following header:

```http
Content-Type: application/json
X-Nodium-Signature: sha256=<64-char-lowercase-hex-digest>
```

The signature is computed as `HMAC-SHA256(secret, raw_request_body_bytes)` and formatted as `sha256=<hex>`.

::: warning Always Verify Against Raw Body Bytes
Compute the HMAC digest over the **exact raw HTTP request body bytes** before parsing or re-serializing JSON. Re-encoding JSON (`json.dumps` / `JSON.stringify`) can change whitespace or key order and break signature verification.
:::

## Verification Examples

### Python (FastAPI / Flask)

```python
import hashlib
import hmac
from fastapi import FastAPI, Header, HTTPException, Request

app = FastAPI()
WEBHOOK_SECRET = b"your-nodium-webhook-secret"

@app.post("/webhooks/nodium")
async def receive_nodium_webhook(
    request: Request,
    x_nodium_signature: str | None = Header(default=None),
):
    if not x_nodium_signature or not x_nodium_signature.startswith("sha256="):
        raise HTTPException(status_code=401, detail="Missing signature")

    raw_body = await request.body()
    expected = "sha256=" + hmac.new(
        WEBHOOK_SECRET, raw_body, hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected, x_nodium_signature):
        raise HTTPException(status_code=401, detail="Invalid signature")

    payload = await request.json()
    print("Verified nodium event:", payload.get("event"), payload.get("device"))
    return {"ok": True}
```

### Node.js (Express)

```javascript
import crypto from 'node:crypto'
import express from 'express'

const app = express()
const WEBHOOK_SECRET = process.env.NODIUM_WEBHOOK_SECRET || 'your-nodium-webhook-secret'

// Capture raw body buffer for HMAC verification
app.post(
  '/webhooks/nodium',
  express.raw({ type: 'application/json' }),
  (req, res) => {
    const signature = req.header('X-Nodium-Signature') || ''
    const expected =
      'sha256=' +
      crypto.createHmac('sha256', WEBHOOK_SECRET).update(req.body).digest('hex')

    const sigBuf = Buffer.from(signature, 'utf8')
    const expBuf = Buffer.from(expected, 'utf8')

    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return res.status(401).json({ error: 'Invalid signature' })
    }

    const payload = JSON.parse(req.body.toString('utf8'))
    console.log('Verified nodium event:', payload.event, payload.device)
    return res.json({ ok: true })
  }
)

app.listen(3001)
```

### Go (`net/http`)

```go
package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"io"
	"net/http"
	"os"
)

func nodiumWebhookHandler(w http.ResponseWriter, r *http.Request) {
	secret := []byte(os.Getenv("NODIUM_WEBHOOK_SECRET"))
	sigHeader := r.Header.Get("X-Nodium-Signature")

	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "bad body", http.StatusBadRequest)
		return
	}

	mac := hmac.New(sha256.New, secret)
	mac.Write(body)
	expected := "sha256=" + hex.EncodeToString(mac.Sum(nil))

	if !hmac.Equal([]byte(expected), []byte(sigHeader)) {
		http.Error(w, "invalid signature", http.StatusUnauthorized)
		return
	}

	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"ok":true}`))
}
```

## Next Steps

- Manage user roles and 2FA policies in [Users, 2FA & 14-Module RBAC](/guide/rbac-users).

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// Helper function to create a signed JWT for Google APIs
async function signJwt(clientEmail: string, privateKeyString: string, scopes: string[]) {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 3600; // 1 hour expiration

  const header = {
    alg: "RS256",
    typ: "JWT",
  };

  const payload = {
    iss: clientEmail,
    scope: scopes.join(" "),
    aud: "https://oauth2.googleapis.com/token",
    exp,
    iat,
  };

  const encodedHeader = btoa(JSON.stringify(header)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unsignedToken = `${encodedHeader}.${encodedPayload}`;

  // Parse PEM private key
  const pemHeader = "-----BEGIN PRIVATE KEY-----";
  const pemFooter = "-----END PRIVATE KEY-----";
  
  const keyContent = privateKeyString
    .replace(/\\n/g, '\n')
    .replace(pemHeader, '')
    .replace(pemFooter, '')
    .replace(/\s/g, '');
    
  const binaryDer = Uint8Array.from(atob(keyContent), c => c.charCodeAt(0));

  const key = await crypto.subtle.importKey(
    "pkcs8",
    binaryDer,
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256",
    },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsignedToken)
  );

  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return `${unsignedToken}.${encodedSignature}`;
}

// Helper to get Google access token
async function getGoogleAccessToken() {
  const serviceAccountJsonStr = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_JSON');
  if (!serviceAccountJsonStr) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON environment variable is missing.');
  }

  const credentials = JSON.parse(serviceAccountJsonStr);
  const jwt = await signJwt(credentials.client_email, credentials.private_key, ['https://www.googleapis.com/auth/spreadsheets']);

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`Failed to get access token: ${JSON.stringify(data)}`);
  }

  return data.access_token;
}

serve(async (req: Request) => {
  try {
    const payload = await req.json();
    
    // We only process INSERT events (new transactions) to avoid complex row updating logic in Google Sheets
    if (payload.type !== 'INSERT') {
       return new Response(JSON.stringify({ message: "Ignoring non-insert event" }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    const tx = payload.record;
    
    const spreadsheetId = Deno.env.get('GOOGLE_SHEET_ID');
    if (!spreadsheetId) {
      throw new Error('GOOGLE_SHEET_ID is missing');
    }

    const accessToken = await getGoogleAccessToken();
    
    // Format the row for Google Sheets matching the frontend CSV export layout
    const typeStr = tx.type === 'income' ? 'Ingreso' : 'Gasto';
    
    // Adjust date string to UTC to avoid timezone shifts
    const txDate = new Date(tx.date);
    const dateStr = `${txDate.getUTCFullYear()}-${String(txDate.getUTCMonth() + 1).padStart(2, '0')}-${String(txDate.getUTCDate()).padStart(2, '0')}`;
    
    const rowData = [
      [dateStr, tx.merchant || '', tx.category || '', typeStr, tx.amount, tx.currency || '', tx.notes || '']
    ];

    const sheetsApiUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:append?valueInputOption=USER_ENTERED`;
    
    const sheetRes = await fetch(sheetsApiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rowData
      })
    });

    const sheetData = await sheetRes.json();
    
    if (!sheetRes.ok) {
      console.error("Google Sheets API Error:", sheetData);
      throw new Error(`Google Sheets API Error: ${JSON.stringify(sheetData)}`);
    }

    return new Response(JSON.stringify({ success: true, message: "Row appended" }), { headers: { "Content-Type": "application/json" } });
  } catch (error) {
    console.error("Edge Function Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});

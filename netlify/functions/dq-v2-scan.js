// Isolated v2 prototype. No changes to existing QR routes.
const { randomUUID } = require('node:crypto');
exports.handler = async (event) => {
  const headers = {'Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
  if(event.httpMethod !== 'GET') return {statusCode:405,headers,body:'Method not allowed'};
  const id = event.queryStringParameters?.id || '';
  if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return {statusCode:404,headers,body:'Unknown code'};
  let record, destination;
  try {
    const registry=JSON.parse(process.env.DQ_CAMPAIGNS_JSON || '{}');
    if(!Object.hasOwn(registry,id)) throw Error('Unknown code');
    record=registry[id];
    destination=new URL(record.destination);
    if(destination.protocol!=='https:' || destination.username || destination.password) throw Error('Invalid destination');
  } catch { return {statusCode:404,headers,body:'Unknown code'}; }
  const payload={event_id:randomUUID(),event_type:'qr_redirect',timestamp:new Date().toISOString(),qr_id:id,campaign_id:record.campaign_id||id,territory:record.territory||'',ambassador_id:record.ambassador_id||''};
  // Territory is assigned placement, not the scanner's location.
  if(record.ambassador_id) destination.searchParams.set('utm_content',record.ambassador_id);
  destination.searchParams.set('utm_source','dynamic_q');
  destination.searchParams.set('utm_medium','qr');
  destination.searchParams.set('utm_campaign',payload.campaign_id);
  try {
    const hook=new URL(process.env.DQ_ZAPIER_WEBHOOK_URL || '');
    if(hook.origin!=='https://hooks.zapier.com' || !hook.pathname.startsWith('/hooks/catch/')) throw Error('Invalid hook');
    const response=await fetch(hook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(1500)});
    if(!response.ok) throw Error('Delivery failed');
  } catch { console.warn('Dynamic Q scan event not delivered',payload.event_id); }
  return {statusCode:302,headers:{...headers,Location:destination.toString()},body:''};
};

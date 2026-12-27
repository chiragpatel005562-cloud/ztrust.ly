import {describe,it,expect,vi,afterEach,beforeEach} from 'vitest';
const code='synthetic-private-access-code-123';
const valid={language:'en',intent:'complaint',issue:'wrong_item',photoSignal:'not_provided',confidence:.9,summary:'Reported wrong dish.'};
beforeEach(()=>{vi.resetModules();vi.stubEnv('VITE_ZTRUST_AI_URL','https://example.invalid/functions/v1/ztrust-ai');vi.stubEnv('VITE_ZTRUST_SUPABASE_PUBLISHABLE_KEY','synthetic-publishable-key');});
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();});
describe('Live AI activation · mocked transport, not provider results',()=>{
 it('requires a successful real-shaped connection response before enabling',async()=>{
  const fetcher=vi.fn().mockResolvedValue({ok:true,json:async()=>({advisory:valid})});
  vi.stubGlobal('fetch',fetcher);
  const ai=await import('./aiAssist');
  expect(ai.aiEnabled()).toBe(false);
  const pending=ai.verifyAIConnection(code);
  expect(ai.aiEnabled()).toBe(false);
  expect((await pending).status).toBe('valid');expect(ai.aiEnabled()).toBe(true);
  expect(fetcher.mock.calls[0][0]).toContain('/functions/v1/ztrust-ai');
  const request=fetcher.mock.calls[0][1];
  expect(request.headers['X-ZTrust-Access']).toBe(code);
  expect(JSON.parse(request.body).mode).toBe('text');
  ai.setAIAccessCode('');expect(ai.aiEnabled()).toBe(false);
 });
 it('invalid response and network failure stay disabled',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce({ok:true,json:async()=>({advisory:{...valid,confidence:2}})}).mockRejectedValueOnce(new Error('offline'));
  vi.stubGlobal('fetch',fetcher);
  const ai=await import('./aiAssist');
  expect((await ai.verifyAIConnection(code)).status).toBe('unavailable');expect(ai.aiEnabled()).toBe(false);
  expect((await ai.verifyAIConnection(code)).status).toBe('unavailable');expect(ai.aiEnabled()).toBe(false);
 });
 it('explicit human and safety requests bypass network even after connection',async()=>{
  const fetcher=vi.fn().mockResolvedValue({ok:true,json:async()=>({advisory:valid})});vi.stubGlobal('fetch',fetcher);
  const ai=await import('./aiAssist');await ai.verifyAIConnection(code);
  const body={mode:'text' as const,item:'Paneer Wrap',issue:'missing_item',language:'hinglish' as const};
  expect((await ai.getAdvisory({...body,text:'Mujhe insaan se baat karni hai'})).status).toBe('demo');
  expect((await ai.getAdvisory({...body,text:'Khana kharab hai'})).status).toBe('demo');
  expect(fetcher).toHaveBeenCalledTimes(1);
 });
 it('missing endpoint cannot activate or send network traffic',async()=>{
  vi.stubEnv('VITE_ZTRUST_AI_URL','');const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
  const ai=await import('./aiAssist');expect(ai.aiConfigured()).toBe(false);
  expect((await ai.verifyAIConnection(code)).status).toBe('unavailable');expect(fetcher).not.toHaveBeenCalled();
 });
});

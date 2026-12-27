import {useEffect,useRef,useState} from 'react';
import {inspectCameraFrames,type CaptureEvidence} from '../engine/packagingIssue';
type Props={t:(text:string)=>string;onCapture:(e:CaptureEvidence)=>void;onSimulate:()=>void;onSkip:()=>void;liveAI:boolean;sampleDescription?:string;purpose?:'packaging'|'wrong_item'|'safety'};
export function GuidedCamera({t,onCapture,onSimulate,onSkip,liveAI,sampleDescription,purpose='packaging'}:Props){
 const video=useRef<HTMLVideoElement>(null),stream=useRef<MediaStream|null>(null),generation=useRef(0);
 const [status,setStatus]=useState<'idle'|'opening'|'ready'|'capturing'|'error'>('idle');
 const [preview,setPreview]=useState<CaptureEvidence|null>(null),[consent,setConsent]=useState(false);
 const stop=()=>{generation.current++;stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;};
 useEffect(()=>()=>stop(),[]);
 const open=async()=>{
  stop();setPreview(null);setConsent(false);setStatus('opening');const version=generation.current;
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera unavailable');
   const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
   if(version!==generation.current){media.getTracks().forEach(track=>track.stop());return;}
   stream.current=media;if(!video.current)throw Error('Camera view unavailable');
   video.current.srcObject=media;await video.current.play();if(version===generation.current)setStatus('ready');
  }catch{if(version===generation.current){stop();setStatus('error');}}
 };
 const capture=async()=>{
  const v=video.current;if(!v||!v.videoWidth||status!=='ready')return;
  setStatus('capturing');const version=generation.current;
  try{
   const sample=document.createElement('canvas');sample.width=160;sample.height=120;
   const ctx=sample.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('No camera canvas');
   ctx.drawImage(v,0,0,160,120);const a=ctx.getImageData(0,0,160,120);
   await new Promise(r=>setTimeout(r,260));
   if(version!==generation.current)return;
   ctx.drawImage(v,0,0,160,120);const b=ctx.getImageData(0,0,160,120);
   const check=inspectCameraFrames(a,b);
   const full=document.createElement('canvas'),scale=Math.min(1,(purpose==='wrong_item'?1000:640)/Math.max(v.videoWidth,v.videoHeight));
   full.width=Math.max(1,Math.round(v.videoWidth*scale));full.height=Math.max(1,Math.round(v.videoHeight*scale));
   const fullCtx=full.getContext('2d');if(!fullCtx)throw Error('No camera canvas');
   fullCtx.drawImage(v,0,0,full.width,full.height);const image=full.toDataURL('image/jpeg',.68);
   if(image.length>300000)throw Error('Photo too large');
   stop();setPreview({source:'live',image,...check,consent:false});setStatus('idle');
  }catch{if(version===generation.current){stop();setStatus('error');}}
 };
 return <div className="chat-attachment">
  <strong>{t(purpose==='safety'?'Optional safety photo':purpose==='wrong_item'?'Capture the received dish and label':'Capture packaging damage')}</strong>
  <p className="chat-hint">{t(purpose==='safety'?'If safe to do so, frame the food or packaging. A photo is optional.':purpose==='wrong_item'?'Open the container and frame the dish with any lid sticker or KOT slip. Cover personal details. Gallery uploads are not available.':'Open the camera and frame the food and damaged packaging. Gallery uploads are not available.')}</p>
  {!preview&&status==='idle'&&<><div className="chat-item" style={{display:'block'}}>
    <strong>{t('Recorded sample')}</strong>
    {sampleDescription&&<p>{t(sampleDescription)}</p>}
    <p className="chat-hint">{t('Uses a fixed test signal, not live photo verification.')}</p>
   </div><button type="button" className="button button-primary" onClick={()=>{stop();onSimulate();}}>{t('Use recorded sample')}</button></>}
  {!liveAI&&purpose!=='safety'&&<p className="chat-hint">{t('Live AI is not connected. A real camera photo will be saved for human review; the recorded sample can test automation.')}</p>}
  <video ref={video} muted playsInline autoPlay style={{display:['opening','ready','capturing'].includes(status)?'block':'none',width:'100%',maxHeight:260,borderRadius:12,background:'#222'}}/>
  {preview?<><img className="chat-preview" src={preview.image} alt={t(purpose==='safety'?'Captured safety photo':purpose==='wrong_item'?'Captured dish and label photo':'Captured packaging photo')}/><small>{t('Captured locally. This is not proof of image authenticity.')}</small>{liveAI&&<label style={{display:'flex',gap:8,alignItems:'start'}}><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{t(purpose==='wrong_item'?'I agree to send this staged food photo to the AI provider for label and menu comparison. No personal information.':'I agree to send this staged food photo to the AI provider for severity assessment. No personal information.')}</label>}<button className="button button-primary" onClick={()=>onCapture({...preview,consent:liveAI&&consent})}>{t('Use photo')}</button><button className="button button-secondary" onClick={open}>{t('Retake photo')}</button></>:status==='ready'||status==='capturing'?<button className="button button-primary" disabled={status==='capturing'} onClick={capture}>{t('Capture photo')}</button>:<button className="button button-secondary" disabled={status==='opening'} onClick={open}>{t(status==='opening'?'Opening camera…':'Open camera')}</button>}
  {status==='error'&&<p role="alert">{t('Camera is unavailable or permission was denied. You can still submit your concern.')}</p>}
  <button className="button button-secondary" onClick={()=>{stop();onSkip();}}>{t(purpose==='safety'?'Continue without photo':"Can't take photo? Skip to review")}</button>
  {(preview||status!=='idle')&&<button className="chat-skip" onClick={()=>{stop();onSimulate();}}>{t('Use recorded sample')}</button>}
 </div>;
}

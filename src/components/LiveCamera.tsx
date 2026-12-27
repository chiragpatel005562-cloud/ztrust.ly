import {GuidedCamera} from './GuidedCamera';
import type {CaptureEvidence} from '../engine/packagingIssue';
export function LiveCamera(props:{t:(text:string)=>string;onCapture:(e:CaptureEvidence)=>void;onSimulate:()=>void;onSkip:()=>void;liveAI:boolean;sampleDescription?:string}){
 return <GuidedCamera {...props} purpose="packaging"/>;
}

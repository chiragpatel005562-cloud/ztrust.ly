import {GuidedCamera} from './GuidedCamera';
import type {CaptureEvidence} from '../engine/packagingIssue';
/** Reuses the browser camera guard; only the guided capture and purpose differ. */
export function WrongItemCamera(props:{t:(text:string)=>string;onCapture:(e:CaptureEvidence)=>void;onSimulate:()=>void;onSkip:()=>void;liveAI:boolean;sampleDescription?:string}){
 return <GuidedCamera {...props} purpose="wrong_item"/>;
}


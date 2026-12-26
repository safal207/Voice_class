// Single-voice pitch estimation for short practice tones. No recording or network.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function estimatePitch(input,sampleRate,{minHz=65,maxHz=1050,minRms=.006,threshold=.16}={}){
  if(!input?.length||!Number.isFinite(sampleRate)||sampleRate<8000||minHz<=0||maxHz<=minHz)return null;
  // Average adjacent samples before decimating: lower CPU cost and less high-frequency noise.
  const stride=Math.max(1,Math.floor(sampleRate/12000)),rate=sampleRate/stride;
  const n=Math.floor(input.length/stride), signal=new Float64Array(n);
  let mean=0;
  for(let i=0;i<n;i++){let sum=0;for(let j=0;j<stride;j++)sum+=input[i*stride+j];signal[i]=sum/stride;mean+=signal[i];}
  mean/=n;
  let energy=0;for(let i=0;i<n;i++){signal[i]-=mean;energy+=signal[i]**2;}
  const rms=Math.sqrt(energy/n);if(!Number.isFinite(rms)||rms<minRms)return null;
  const minLag=Math.max(2,Math.floor(rate/maxHz)),maxLag=Math.min(Math.ceil(rate/minHz),Math.floor(n/3));
  if(maxLag<minLag+2)return null;
  const span=n-maxLag,normalized=new Float64Array(maxLag+1);
  normalized[0]=1;let running=0;
  for(let lag=1;lag<=maxLag;lag++){
    let d=0;for(let i=0;i<span;i++){const delta=signal[i]-signal[i+lag];d+=delta*delta;}
    running+=d;normalized[lag]=running>0?d*lag/running:1;
  }
  let best=-1;
  for(let lag=minLag;lag<maxLag;lag++){
    if(normalized[lag]<threshold){while(lag<maxLag-1&&normalized[lag+1]<normalized[lag])lag++;best=lag;break;}
  }
  if(best<1||best>=maxLag)return null;
  const a=normalized[best-1],b=normalized[best],c=normalized[best+1];
  const curvature=a-2*b+c;
  const offset=curvature>0?clamp(.5*(a-c)/curvature,-.5,.5):0;
  const frequency=rate/(best+offset),confidence=1-b;
  if(frequency<minHz*.98||frequency>maxHz*1.02||confidence<.82)return null;
  return {frequency,confidence,rms};
}
export function pitchCents(frequency,targetHz){
  return frequency>0&&targetHz>0&&Number.isFinite(frequency)&&Number.isFinite(targetHz)
    ?1200*Math.log2(frequency/targetHz):null;
}
export function nearestMidi(frequency){return frequency>0&&Number.isFinite(frequency)?Math.round(69+12*Math.log2(frequency/440)):null;}
export function createHold({tolerance=45,durationMs=900,maxGapMs=180}={}){
  let start=null,last=null,done=false;
  return {reset(){start=null;last=null;done=false;},update(cents,time){
    if(done)return {fraction:1,complete:true};
    if(cents===null||!Number.isFinite(cents)||Math.abs(cents)>tolerance||!Number.isFinite(time)){
      start=null;last=null;return {fraction:0,complete:false};
    }
    if(start===null||time<last||time-last>maxGapMs)start=time;
    last=time;const fraction=clamp((time-start)/durationMs,0,1);
    done=fraction>=1;return {fraction,complete:done};
  }};
}

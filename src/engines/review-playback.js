// Factory: initialization and patch order are controlled by main.js.
export default function createReviewPlayback(__hsDeps){
const ReviewPlayback = {
        job:null,
        optionPauseMs:1200,
        parts(sent, mode, order){
          const raw=String(sent?.english||'').trim(), meta=sent?._henReview;
          if(!raw)return [];
          const label=(mode||meta?.mode)==='part1'?'ABCD'[Number(order??meta?.order)]:null;
          if(!label)return [raw];
          const clean=raw.replace(/^\s*(?:\(([A-D])\)|([A-D])[.):])\s*/i,(match,a,b)=>(a||b).toUpperCase()===label?'':match).trim();
          return clean?[label+'.',clean]:[];
        },
        cancel(owner){
          if(this.job&&(!owner||this.job.owner===owner)){clearTimeout(this.job.timer);this.job=null;}
        },
        play(owner,sent,opts={}){
          this.cancel();
          const parts=this.parts(sent,opts.mode,opts.order),job={owner,timer:null,epoch:0,tries:0,part:0};
          this.job=job;
          const live=()=>this.job===job;
          const finish=(ok,reason)=>{
            if(!live())return;
            clearTimeout(job.timer);this.job=null;
            if(ok)opts.onEnded?.();else opts.onError?.(reason);
          };
          if(!parts.length){finish(false,'empty');return;}
          const advance=()=>{
            if(!live())return;
            clearTimeout(job.timer);job.epoch++;
            if(job.part+1>=parts.length){finish(true);return;}
            job.part++;job.tries=0;
            const token=__hsDeps.AppState.audio.playToken;
            job.timer=setTimeout(()=>{
              if(!live())return;
              if(__hsDeps.AppState.audio.playToken!==token){finish(false,'interrupted');return;}
              attempt();
            },this.optionPauseMs);
          };
          const attempt=()=>{
            if(!live())return;
            const epoch=++job.epoch,guard=()=>live()&&epoch===job.epoch;
            const text=parts[job.part];job.tries++;let started=false,idle=0,expected,startedAt=Date.now();
            const retry=reason=>{
              if(!guard())return;
              clearTimeout(job.timer);job.epoch++;
              if(job.tries<2&&!['unsupported','not-allowed','interrupted','canceled','empty'].includes(reason)){
                __hsDeps.AudioEngine.stop(true);job.timer=setTimeout(attempt,320);
              }else finish(false,reason);
            };
            __hsDeps.AudioEngine.speak(text,{repeats:1,rate:opts.rate,reviewSystemVoice:job.tries>1,silentError:true,
              onStarted:()=>{if(guard())started=true;},
              onEnded:()=>{if(guard())advance();},
              onError:reason=>retry(reason||'unavailable')
            });
            if(!guard())return;
            expected=__hsDeps.AppState.audio.playToken;
            const poll=()=>{
              if(!guard())return;
              if(expected!==__hsDeps.AppState.audio.playToken){finish(false,'interrupted');return;}
              const synth=window.speechSynthesis,elapsed=Date.now()-startedAt;
              if(synth?.speaking&&!synth.paused)started=true;
              if(started&&!synth?.speaking&&!synth?.pending&&!synth?.paused){
                if(++idle>=2){
                  __hsDeps.AudioEngine.stop(true);advance();return;
                }
              }else idle=0;
              if((!started&&elapsed>10000)||elapsed>Math.max(30000,text.length*220/Math.max(.5,Number(opts.rate)||1)+10000)){
                retry('timeout');return;
              }
              job.timer=setTimeout(poll,400);
            };
            job.timer=setTimeout(poll,400);
          };
          attempt();
        }
      };
return ReviewPlayback;
}

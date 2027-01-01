// Factory: initialization and patch order are controlled by main.js.
export default function createLCModule(__hsDeps){
const LCModule={
        overlay:null,frame:null,nonce:null,testId:null,owner:null,ownerToken:null,busy:false,closing:false,fromToeic:false,
        loadSource:async function(){return (await import("./exam-template.html?raw")).default;},
        esc:__hsDeps.escapeHtml,
        entry(){return __hsDeps.ToeicListeningNav.testsPanel()},
        session(){const s=__hsDeps.HS9Cloud.session;return s&&s.expiresAt>Date.now()?s:null},
        async rpc(action,payload={}){if(!this.session())throw Error('Phiên đăng nhập đã hết hạn. Mở Education Ecosystem để đăng nhập lại.');if(this.owner&&this.session().token!==this.ownerToken)throw Error('Tài khoản đã thay đổi. Mở lại thư viện Listening.');return __hsDeps.HS9Cloud.rpc(action,{...payload,...(this.testId?{testId:this.testId}:{})})},
        mount(){if(this.overlay)return;
          const box=document.createElement('div');box.id='hs-lc-overlay';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','TOEIC Listening');box.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#f7f9f9;color:#143426;display:flex;flex-direction:column;font-family:Arial,sans-serif';
          box.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 18px;border-bottom:1px solid #d9e1de;background:#fff"><strong>HENGLISH STUDY · TOEIC Listening</strong><button type="button" id="hs-lc-exit" style="border:1px solid #9baba5;background:#fff;border-radius:5px;color:#143426;padding:8px 14px;cursor:pointer">Đóng / Về thư viện</button></div><div id="hs-lc-content" style="flex:1;min-height:0;overflow:auto"></div>';
          document.body.append(box);this.overlay=box;this.scrollBefore=document.body.style.overflow;document.body.style.overflow='hidden';this.focusBefore=document.activeElement;
          box.querySelector('#hs-lc-exit').onclick=()=>this.close();
          box.querySelector('#hs-lc-exit').focus();
        },
        content(){return this.overlay?.querySelector('#hs-lc-content')},
        status(msg){const el=this.content();if(el){el.innerHTML='<div style="max-width:860px;margin:34px auto;padding:22px"><p role="status">'+this.esc(msg)+'</p><button type="button" class="btn btn-outline" data-hs-lc-refresh>Thử lại</button></div>'}},
        async open(){if(this.busy||this.frame)return;this.mount();if(!this.session()){const c=this.content();c.innerHTML='<div style="max-width:660px;margin:40px auto;padding:24px"><h2>Đăng nhập để luyện Listening</h2><p>Sử dụng mã học viên hoặc giáo viên trong Education Ecosystem để lưu bài làm theo tài khoản.</p><button type="button" class="btn btn-primary" data-hs-lc-login>Đến trang đăng nhập</button></div>';return}
          this.testId=null;this.owner=null;this.ownerToken=null;this.busy=true;this.status('Đang tải danh sách đề Listening…');
          try{const r=await this.rpc('lc.catalog');if(!this.overlay)return;const el=this.content();el.innerHTML='<div style="max-width:1060px;margin:24px auto;padding:20px"><h2>TOEIC Listening Library</h2><p>'+this.esc(r.role==='teacher'?'Giáo viên · Có thể chạy thử đề DRAFT.':'Chọn đề được cấp quyền.')+'</p>'+(r.tests.length?r.tests.map(t=>'<article style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;background:#fff;border:1px solid #d9e1de;border-radius:10px;padding:18px;margin:12px 0"><div><strong style="font-size:17px">'+this.esc(t.name)+'</strong><p style="margin:5px 0;color:#50665c">'+this.esc(t.series)+' · '+t.total+' câu · '+t.duration+' phút · '+this.esc(t.state)+(t.running?' · Đang làm':'')+(t.best!==null?' · Best '+Math.round(t.best)+'%':'')+'</p></div><button class="btn btn-primary" type="button" data-hs-lc-test="'+this.esc(t.id)+'">Mở đề</button></article>').join(''):'<p>Chưa có đề được xuất bản hoặc cấp quyền cho tài khoản. Liên hệ giáo viên.</p>')+'</div>';}
          catch(e){this.status(e.message||'Không tải được đề Listening.');}finally{this.busy=false}
        },
        vocabularyKey(){return 'henglish.lc.vocabulary.'+this.owner?.id+'.v1'},
        async launch(id){if(this.busy||this.frame||!this.session())return;this.busy=true;this.testId=id;this.status('Đang chuẩn bị đề và kiểm tra dữ liệu audio…');
          try{const token=this.session().token,r=await this.rpc('lc.open');if(!this.overlay)return;if(this.session()?.token!==token)throw Error('Phiên đăng nhập đã thay đổi. Mở lại đề.');this.owner=r.actor;this.ownerToken=token;this.nonce=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('');let vocab=[];try{vocab=JSON.parse(localStorage.getItem(this.vocabularyKey())||'[]');if(!Array.isArray(vocab))vocab=[]}catch(_){}
            const data={...r.data,actor:r.actor,initialState:r.saved,marks:r.marks,savedVocabulary:vocab,bridgeNonce:this.nonce};
            const decode=await this.loadSource();if(!this.overlay||this.testId!==id||this.session()?.token!==token||this.ownerToken!==token)return;
            const json=JSON.stringify(data).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
            const iframe=document.createElement('iframe');iframe.title='Listening Engine V3';iframe.setAttribute('sandbox','allow-scripts allow-modals allow-downloads');iframe.setAttribute('allow','autoplay; fullscreen');iframe.setAttribute('allowfullscreen','');iframe.style.cssText='width:100%;height:100%;border:0;background:white;display:block';
            this.frame=iframe;this.content().innerHTML='';this.content().append(iframe);iframe.srcdoc=decode.replace('__LC_RUNTIME_DATA__',()=>json);
          }catch(e){this.testId=null;this.owner=null;this.status(e.message||'Không mở được đề.');}finally{this.busy=false}
        },
        async message(e){const m=e.data;if(!this.frame||e.source!==this.frame.contentWindow||m?.lcBridge!==this.nonce)return;
          if(m.event==='learn'){
            if(!this.session()||this.session().token!==this.ownerToken||!['dictation','shadowing'].includes(m.mode)||!Number.isInteger(m.first)||m.first<1||m.first>100)return;
            const testId=this.testId,token=this.ownerToken,src=e.source,nonce=this.nonce;
            if(m.mark===true){
              try{const list=await this.rpc('lc.learn.list'),g=list.groups.find(g=>g.first===m.first&&g.unlocked);if(!g)throw Error('Nhóm câu chưa mở khóa.');if(this.testId!==testId||this.ownerToken!==token||this.frame?.contentWindow!==src)throw Error('Đề đã thay đổi.');
                await this.rpc('lc.learn.mark',{version:list.version,groupId:g.id,cueId:String(m.cueId||''),saved:true,eventId:__hsDeps.LCLearning.eventId()});
                if(this.frame?.contentWindow===src&&this.ownerToken===token)src.postMessage({lcBridge:nonce,event:'learning-mark',ok:true},'*');
              }catch(err){if(this.frame?.contentWindow===src)src.postMessage({lcBridge:nonce,event:'learning-mark',ok:false,error:String(err.message||err)},'*');}
              return;
            }
            this.destroyFrame();this.fromToeic=false;this.close();__hsDeps.LCLearning.fromReview(testId,m.first,String(m.cueId||''),m.mode);return;
          }
          if(m.event==='closed'){if(!this.closing)return;clearTimeout(this.closeTimer);this.closing=false;if(m.ok){this.returnFromExam()}else if(confirm('Chưa xác nhận lưu tiến độ: '+m.error+'\nThoát và giữ bản lưu gần nhất trên máy chủ?')){this.returnFromExam()}return}
          if(typeof m.id!=='number'||typeof m.action!=='string')return;const src=e.source,nonce=this.nonce;
          try{let result;if(m.action==='local.vocabulary'){
              const items=Array.isArray(m.payload?.items)?m.payload.items.slice(0,5000):[];if(!this.session()||this.session().token!==this.ownerToken)throw Error('Phiên đăng nhập hết hạn.');localStorage.setItem(this.vocabularyKey(),JSON.stringify(items));result={ok:true};
            }else{
              if(!['lc.start','lc.save','lc.submit','lc.review','lc.bookmark','lc.state'].includes(m.action))throw Error('Action not allowed.');
              result=await this.rpc(m.action,m.payload||{});
            }
            if(this.frame?.contentWindow===src)src.postMessage({lcBridge:nonce,reply:true,id:m.id,ok:true,result},'*');
          }catch(err){if(this.frame?.contentWindow===src)src.postMessage({lcBridge:nonce,reply:true,id:m.id,ok:false,error:String(err.message||err)},'*')}
        },
        returnFromExam(){const inline=this.fromToeic;this.destroyFrame();if(inline){this.fromToeic=false;this.close();__hsDeps.ToeicListeningNav.refresh();}else this.open()},
        destroyFrame(){this.frame?.remove();this.frame=null;this.nonce=null;this.owner=null;this.ownerToken=null;this.testId=null;this.closing=false;clearTimeout(this.closeTimer)},
        close(){if(this.busy){alert('Đang tải dữ liệu. Vui lòng đợi yêu cầu hoàn tất.');return}
          if(this.frame){if(this.closing)return;if(!confirm('Về thư viện Listening? Tiến độ hiện tại sẽ được lưu trước khi thoát.'))return;this.closing=true;this.frame.contentWindow.postMessage({lcBridge:this.nonce,command:'leave'},'*');this.closeTimer=setTimeout(()=>{this.closing=false;if(confirm('Chưa nhận xác nhận lưu. Thoát và giữ bản lưu gần nhất trên máy chủ?')){this.returnFromExam()}},90000);return}
          this.overlay?.remove();this.overlay=null;document.body.style.overflow=this.scrollBefore||'';this.focusBefore?.focus?.();this.testId=null;this.owner=null;
        }
      };
return LCModule;
}

// Factory: initialization and patch order are controlled by main.js.
export default function createClassroomTransport(__hsDeps){
const ClassroomTransport={
        endpoint(){const value=document.querySelector('meta[name="henglish-classroom-api"]')?.content?.trim()||'/api/classroom',u=new URL(value,location.href);if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))throw Error('Cần mở HENGLISH STUDY qua kết nối HTTPS.');if(u.username||u.password||u.search||u.hash)throw Error('Địa chỉ kết nối không hợp lệ. Liên hệ quản trị viên.');return u.href;},
        native(){return !!window.google?.script?.run;},
        available(){return this.native()||['https:','http:'].includes(location.protocol);},
        explain(code,status=0){
          const messages={NO_ROUTE:'Máy chủ chưa có đường dẫn kết nối lớp học (404). Liên hệ quản trị viên.',BRIDGE_CONFIG:'Máy chủ trung gian chưa được cấu hình. Liên hệ quản trị viên.',ORIGIN_DENIED:'Tên miền website chưa được cấp quyền kết nối. Liên hệ quản trị viên.',GAS_SECRET:'Khóa kết nối máy chủ chưa khớp. Liên hệ quản trị viên.',GAS_ACCESS:'Máy chủ Google chưa cho phép truy cập. Liên hệ quản trị viên.',GAS_VERSION:'Máy chủ chưa cập nhật đúng phiên bản. Liên hệ quản trị viên.',UPSTREAM_NON_JSON:'Máy chủ trả về trang web thay vì dữ liệu. Kiểm tra triển khai.',UPSTREAM_TIMEOUT:'Máy chủ phản hồi quá lâu. Hãy tải lại để kiểm tra thao tác đã được lưu chưa.',UPSTREAM_UNAVAILABLE:'Không thể kết nối máy chủ dữ liệu. Vui lòng thử lại sau.',TOO_LARGE:'Dữ liệu vượt giới hạn kết nối.',BAD_REQUEST:'Yêu cầu kết nối không hợp lệ.',BAD_JSON:'Yêu cầu kết nối không hợp lệ.'};
          return messages[code]||(status===404||status===405?messages.NO_ROUTE:status===403?messages.ORIGIN_DENIED:status===429?'Máy chủ đang bận. Vui lòng thử lại sau.':status===504?messages.UPSTREAM_TIMEOUT:'Chưa thể kết nối không gian lớp học. Vui lòng thử lại sau.');
        },
        async rpc(name,args,timeout=65000){
          if(!['getLearningData','enrollClass','ecRpc'].includes(name))throw Error('Yêu cầu kết nối không hợp lệ.');
          if(this.native())return new Promise((resolve,reject)=>{let done=false;const end=(fn,value)=>{if(done)return;done=true;clearTimeout(timer);fn(value);},timer=setTimeout(()=>end(reject,Error(this.explain('UPSTREAM_TIMEOUT'))),timeout);try{const runner=window.google.script.run.withSuccessHandler(v=>end(resolve,v)).withFailureHandler(()=>end(reject,Error(this.explain('UPSTREAM_UNAVAILABLE'))));if(typeof runner[name]!=='function')throw Error('Tính năng này đang được cập nhật.');runner[name](...args);}catch(e){end(reject,e);}});
          if(!this.available())throw Error('Hãy mở HENGLISH trực tuyến để sử dụng không gian lớp học.');
          const url=this.endpoint(),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
          try{
            let r;try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({name,args}),cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});}
            catch(e){throw Error(controller.signal.aborted?this.explain('UPSTREAM_TIMEOUT'):'Không kết nối được máy chủ lớp học. Kiểm tra mạng hoặc quyền tên miền.');}
            let result;try{result=await r.json();}catch(e){throw Error(controller.signal.aborted?this.explain('UPSTREAM_TIMEOUT'):r.status===404||r.status===405?this.explain('NO_ROUTE'):this.explain('UPSTREAM_NON_JSON'));}
            if(!r.ok||result?.transportCode)throw Error(this.explain(result?.transportCode,r.status));
            if(!result||typeof result!=='object'||Array.isArray(result))throw Error(this.explain('UPSTREAM_NON_JSON'));
            if(result.error)throw Error(result.error==='Unauthorized'?this.explain('GAS_SECRET'):this.explain('UPSTREAM_UNAVAILABLE'));
            return result;
          }finally{clearTimeout(timer);}
        }
      };
return ClassroomTransport;
}

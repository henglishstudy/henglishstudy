module.exports = async (req,res) => {
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
 const {name,args}=req.body||{};
 if(!['getLearningData','enrollClass'].includes(name)||!Array.isArray(args)||JSON.stringify(args).length>25000) return res.status(400).json({error:'Invalid request'});
 const url=process.env.GAS_WEB_APP_URL,secret=process.env.HENGLISH_PROXY_SECRET;
 if(!url||!secret) return res.status(503).json({error:'Not configured'});
 try {const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args,secret}),redirect:'follow'}); const data=await r.json(); if(!r.ok||data.error) throw Error('Upstream'); return res.status(200).json(data);}catch(e){return res.status(502).json({error:'Upstream unavailable'});}
};

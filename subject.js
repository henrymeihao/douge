// SPDX-License-Identifier: LicenseRef-MITNC-1.0
self.onmessage=async({data:rgba})=>{
 try{
  importScripts('./ort.wasm.min.js')
  ort.env.wasm.numThreads=1
  ort.env.wasm.wasmPaths=new URL('./',self.location.href).href
  const session=await ort.InferenceSession.create('./u2netp.onnx',{executionProviders:['wasm']})
  const n=320*320,input=new Float32Array(n*3)
  let peak=1
  for(let i=0;i<rgba.length;i++)if(i%4!==3&&rgba[i]>peak)peak=rgba[i]
  for(let c=0;c<3;c++){
   const mean=[.485,.456,.406][c],std=[.229,.224,.225][c]
   for(let i=0;i<n;i++)input[c*n+i]=(rgba[i*4+c]/peak-mean)/std
  }
  const name=session.outputNames[0]
  const result=await session.run({[session.inputNames[0]]:new ort.Tensor('float32',input,[1,3,320,320])},[name])
  const mask=Uint8Array.from(result[name].data,p=>p>=.5?255:0)
  postMessage(mask,[mask.buffer])
 }catch(err){console.warn(err);postMessage(null)}
}

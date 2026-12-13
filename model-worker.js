// This worker exists only after the visitor requests the device model.
// Model downloads are separate from the portfolio. No API key is required.
let engine,generateCPU,active;
async function loadCPU(){
  const {pipeline,env,TextStreamer,InterruptableStoppingCriteria,StoppingCriteriaList}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
  env.allowLocalModels=false;
  env.backends.onnx.wasm.numThreads=1;
  const generate=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{
    device:'wasm',dtype:'q8',
    progress_callback:p=>{
      if(p.status==='progress'&&p.file?.endsWith('.onnx'))self.postMessage({type:'progress',value:p.progress/100});
    }
  });
  generateCPU=async({messages,id})=>{
    const stoppers=new StoppingCriteriaList(),flag=new InterruptableStoppingCriteria();
    stoppers.push(flag);active=flag;
    let text='';
    const streamer=new TextStreamer(generate.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:piece=>{
      text+=piece;self.postMessage({type:'reply',id,text});
    }});
    try{
      await generate(messages,{max_new_tokens:160,do_sample:false,repetition_penalty:1.08,streamer,stopping_criteria:stoppers});
      self.postMessage({type:'done',id,text});
    }finally{if(active===flag)active=null}
  };
}
self.onmessage=async({data})=>{
  try{
    if(data.type==='init'){
      if(data.cpu){await loadCPU();self.postMessage({type:'ready'});return}
      const {CreateMLCEngine,prebuiltAppConfig}=await import('https://esm.run/@mlc-ai/web-llm@0.2.89');
      const adapter=await navigator.gpu?.requestAdapter();
      if(!adapter)throw Error('WebGPU unavailable');
      const precision=adapter.features.has('shader-f16')?'q4f16_1':'q4f32_1';
      const id='Qwen2.5-1.5B-Instruct-'+precision+'-MLC';
      if(!prebuiltAppConfig.model_list.some(x=>x.model_id===id))throw Error('Model unavailable');
      engine=await CreateMLCEngine(id,{
        initProgressCallback:r=>self.postMessage({type:'progress',value:r.progress})
      },{context_window_size:4096});
      self.postMessage({type:'ready'});return;
    }
    if(data.type==='stop'){engine?.interruptGenerate();active?.interrupt();return}
    if(generateCPU)return await generateCPU(data);
    let text='';
    const stream=await engine.chat.completions.create({
      messages:data.messages,max_tokens:420,stream:true,temperature:.44,repetition_penalty:1.1
    });
    for await(const chunk of stream){
      text+=chunk.choices[0]?.delta?.content||'';
      self.postMessage({type:'reply',id:data.id,text});
    }
    self.postMessage({type:'done',id:data.id,text});
  }catch{self.postMessage({type:'error',id:data.id})}
};

const axios=require('axios');
(async()=>{
  try{
    console.log('Registering...');
    const r=await axios.post('http://localhost:5000/api/auth/register',{name:'a',email:'t'+Date.now()+'@a.com',password:'1'});
    console.log('Token:', r.data.token.substring(0,10));
    console.log('Executing...');
    const res=await axios.post('http://localhost:5000/api/prompt/execute',{prompt:'hello',models:['gemini']},{headers:{Authorization:'Bearer '+r.data.token}});
    console.log('Success:', res.data);
  }catch(e){
    console.log('Error:', e.message);
    if(e.response) console.log('Response:', e.response.data);
  }
})();

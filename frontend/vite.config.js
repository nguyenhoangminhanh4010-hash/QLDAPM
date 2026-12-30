import {defineConfig,loadEnv} from 'vite';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bienDichTuongTac} from './scripts/bien-dich-tuong-tac.mjs';
const directory=fileURLToPath(new URL('.',import.meta.url));

export default defineConfig(({mode})=>{
  const env=loadEnv(mode,path.resolve(directory,'..'),'');
  const target=env.BACKEND_URL||`http://127.0.0.1:${env.PORT||8080}`;
  return {
    root:path.join(directory,'public'),
    publicDir:false,
    resolve:{alias:{'/src':path.join(directory,'src')}},
    build:{outDir:path.join(directory,'dist'),emptyOutDir:true},
    server:{port:5173,fs:{allow:[directory]},proxy:{'/api':target,'/media':target}},
    plugins:[{
      name:'bien-dich-tuong-tac',
      async generateBundle(){
        this.emitFile({type:'asset',fileName:'tuong-tac.js',source:await bienDichTuongTac()});
      },
      configureServer(server){
        server.middlewares.use(async(req,res,next)=>{
          if(req.url?.split('?')[0]!=='/tuong-tac.js') return next();
          try {res.setHeader('Content-Type','application/javascript; charset=utf-8');res.end(await bienDichTuongTac());}
          catch(error){next(error);}
        });
      },
      async closeBundle(){
        const fs=await import('node:fs/promises');
        await fs.mkdir(path.join(directory,'dist/src/assets'),{recursive:true});
        await fs.cp(path.join(directory,'src/assets/images'),path.join(directory,'dist/src/assets/images'),{recursive:true});
      }
    }]
  };
});

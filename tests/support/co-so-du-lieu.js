import dotenv from 'dotenv';
dotenv.config({path:new URL('../../../.env',import.meta.url),quiet:true});
import sql from 'mssql';
export {sql};
export const config={server:process.env.DB_SERVER||'localhost',port:Number(process.env.DB_PORT||1433),database:process.env.DB_NAME||'Mia_petshop',user:process.env.DB_USER||'mia',password:process.env.DB_PASSWORD||'123',options:{encrypt:process.env.DB_ENCRYPT==='true',trustServerCertificate:true,useUTC:false},pool:{max:10,min:0,idleTimeoutMillis:30000}};
let pool;
export async function db(){if(!pool)pool=new sql.ConnectionPool(config).connect().catch(e=>{pool=null;throw e});return pool;}
export async function query(text,params={},connection){const request=(connection||await db()).request();for(const [k,v] of Object.entries(params)){if(v instanceof Date)request.input(k,sql.DateTime2(3),v);else request.input(k,v??null)}return request.query(text);}

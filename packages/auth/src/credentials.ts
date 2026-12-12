import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';

const SALT_BYTES=16;
const KEY_BYTES=64;
const COST={N:32768,r:8,p:3,maxmem:96*1024*1024};
const DAY_MS=86_400_000;
const HASH_PATTERN=/^scrypt-v1:([A-Za-z0-9_-]{22}):([A-Za-z0-9_-]{86})$/;
const TOKEN_PATTERN=/^[A-Za-z0-9_-]{43}$/;
function derive(password:string,salt:Buffer):Promise<Buffer> {
 return new Promise((resolve,reject)=>scrypt(password,salt,KEY_BYTES,COST,(error,key)=>{
  if(error) reject(error);
  else resolve(key);
 }));
}
function supportedPassword(password:string):boolean {
 // Do not trim, normalize or truncate a chosen password.
 const length=[...password].length;
 return length>=12 && length<=256 && Buffer.byteLength(password,'utf8')<=1024;
}
export async function hashPassword(password:string):Promise<string> {
 if(!supportedPassword(password)) throw new RangeError('unsupported_password_length');
 const salt=randomBytes(SALT_BYTES);
 const key=await derive(password,salt);
 return ['scrypt-v1',salt.toString('base64url'),key.toString('base64url')].join(':');
}
export async function verifyPassword(password:string,credential:string):Promise<boolean> {
 if(!supportedPassword(password)) return false;
 const parsed=HASH_PATTERN.exec(credential);
 if(!parsed) return false;
 const salt=Buffer.from(parsed[1],'base64url');
 const expected=Buffer.from(parsed[2],'base64url');
 const actual=await derive(password,salt);
 return timingSafeEqual(actual,expected);
}
export function sessionTokenDigest(token:string):string|null {
 return TOKEN_PATTERN.test(token) ? createHash('sha256').update(token).digest('hex') : null;
}
export function createSessionProof(now=new Date()): {token:string;digest:string;expiresAt:Date} {
 const token=randomBytes(32).toString('base64url');
 return {token,digest:createHash('sha256').update(token).digest('hex'),expiresAt:new Date(now.getTime()+7*DAY_MS)};
}

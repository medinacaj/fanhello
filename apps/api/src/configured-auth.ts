import nodemailer from 'nodemailer';
import type {Sql} from 'postgres';
import {createPaymentProvider} from '@creatorhub/payments/sandbox';
import {connectCommerce} from './commerce.ts';
import {createSandboxPaypal,connectPaypalMembership} from './paypal-membership.ts';
import {connectStudio} from './studio.ts';
import {connectAccounts} from './accounts.ts';
import {editorialAccessFromEnv} from './editorial-access.ts';
import type {AuthRoutes} from './auth-routes.ts';

export async function configuredAuth(sql:Sql,env:NodeJS.ProcessEnv):Promise<AuthRoutes|undefined> {
 if(env.AUTH_ENABLE!=='true') return undefined;
 if(env.CREATORHUB_PUBLIC_PREVIEW==='true') throw new Error('Real accounts are disabled in the public preview');
 const [deployment]=await sql<{preview:boolean}[]>`SELECT to_regclass('creatorhub_preview_meta.marker') IS NOT NULL AS preview`;
 if(!deployment||deployment.preview) throw new Error('Real accounts require a database separate from the preview');
 const {AUTH_ORIGIN,AUTH_TERMS_VERSION,AUTH_TERMS_URL,AUTH_SMTP_URL,AUTH_MAIL_FROM}=env;
 if(!AUTH_ORIGIN||!AUTH_TERMS_VERSION||!AUTH_TERMS_URL||!AUTH_SMTP_URL||!AUTH_MAIL_FROM) throw new Error('Authentication configuration is incomplete');
 const origin=new URL(AUTH_ORIGIN);
 const smtp=new URL(AUTH_SMTP_URL);
 const terms=new URL(AUTH_TERMS_URL,origin);
 const dev=env.NODE_ENV==='development';
 if(origin.origin!==AUTH_ORIGIN || (!dev && origin.protocol!=='https:')) throw new Error('Authentication requires a public HTTPS origin');
 if(terms.protocol!=='https:' && !(dev && terms.origin===origin.origin)) throw new Error('Invalid terms URL');
 if(!['smtp:','smtps:'].includes(smtp.protocol) || !smtp.hostname) throw new Error('Invalid mail transport');
 if(!dev && (!smtp.username||!smtp.password)) throw new Error('Authenticated SMTP is required outside development');
 if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(AUTH_MAIL_FROM)) throw new Error('Invalid authentication mail sender');
 const transport=nodemailer.createTransport({
  host:smtp.hostname,port:smtp.port?Number(smtp.port):smtp.protocol==='smtps:'?465:587,
  secure:smtp.protocol==='smtps:',requireTLS:!dev,
  auth:smtp.username?{user:decodeURIComponent(smtp.username),pass:decodeURIComponent(smtp.password)}:undefined,
  logger:false,debug:false,connectionTimeout:6000,greetingTimeout:6000,socketTimeout:10000
 });
 const account=await connectAccounts(sql,{
  async send(to,token,intent) {
   const link=new URL('/verificar',origin);
   if(intent==='creator')link.searchParams.set('tipo','creador');
   link.hash=token;
   await transport.sendMail({from:AUTH_MAIL_FROM,to,subject:'Verifica tu cuenta de FanHello',
    text:`Abre este enlace para confirmar tu correo y elegir una contraseña. Caduca en 15 minutos. Si no solicitaste una cuenta, ignora este mensaje.\n\n${link.toString()}`});
  },
  async sendReset(to,token) {
   const link=new URL('/recuperar',origin);
   link.hash=token;
   await transport.sendMail({from:AUTH_MAIL_FROM,to,subject:'Recupera tu cuenta de FanHello',
    text:`Abre este enlace para elegir una contraseña nueva. Caduca en 15 minutos. Si no solicitaste el cambio, ignora este mensaje.\n\n${link.toString()}`});
  }
 });
 const provider=createPaymentProvider(env.NODE_ENV,env.DEVELOPMENT_PAYMENT_MODE);
 const commerce=provider?connectCommerce(sql,provider,Number(env.SANDBOX_COMMISSION_BPS ?? 1250)):undefined;
 const paypal=createSandboxPaypal(env,{origin:origin.origin});
 const membership=paypal?connectPaypalMembership(sql,paypal):undefined;
 const editorial=editorialAccessFromEnv([env.FANHELLO_EDITORIAL_CONTENT,env.FANHELLO_EDITORIAL_SERIES_CONTENT],env.FANHELLO_EDITORIAL_GRANTS);
 return {account,membership,editorial,origin:origin.origin,termsVersion:AUTH_TERMS_VERSION,termsUrl:terms.href,studio:connectStudio(sql),commerce};
}

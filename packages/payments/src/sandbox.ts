import {paymentMode} from '@creatorhub/shared/policy';
export type Currency='CLP'|'USD';
export type CaptureRequest={reference:string;currency:Currency;amount:bigint};
export type CaptureReceipt=CaptureRequest & {provider:'SANDBOX'};
export interface PaymentProvider {
 readonly kind:'SANDBOX';
 capture(request:CaptureRequest):Promise<CaptureReceipt>;
}
export function splitSale(gross:bigint,bps:number) {
 if(gross<=0n || gross>1_000_000_000n || !Number.isInteger(bps) || bps<0 || bps>10000) throw new RangeError('invalid_payment_amount');
 const commission=gross*BigInt(bps)/10_000n;
 return {gross,commission,creatorNet:gross-commission};
}
export function createPaymentProvider(environment:string|undefined,requested:string|undefined):PaymentProvider|null {
 if(paymentMode(environment,requested)!=='sandbox') return null;
 return {
  kind:'SANDBOX',
  async capture(request){
   if(request.currency!=='CLP'&&request.currency!=='USD')throw new RangeError('unsupported_currency');
   if(!/^[A-Za-z0-9_-]{1,72}$/.test(request.reference))throw new RangeError('invalid_payment_reference');
   splitSale(request.amount,0);
   return {...request,provider:'SANDBOX'};
  }
 };
}

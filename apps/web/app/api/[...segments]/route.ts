import {serveEmbeddedApi} from '../../../server/api';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const GET=serveEmbeddedApi;
export const POST=serveEmbeddedApi;
